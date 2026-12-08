// Atomic slot locking.
// Each booked slot gets a lock doc whose ID is deterministic:
//   slotLocks/{facilityId}__{YYYY-MM-DD}__{slot-sanitised}
// The booking and its lock are written in ONE batch. Firestore creates a doc
// only if it doesn't already exist, and the security rules forbid overwriting
// a lock — so when two students tap the same slot, exactly one batch wins.
import { db, auth } from "../firebase/config";
import {
    collection, doc, writeBatch, serverTimestamp,
    query, where, onSnapshot,
} from "firebase/firestore";

// Local-date ISO key, e.g. "2026-12-08". Same format as the Flutter app.
export function todayKey() {
    const d = new Date();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${d.getFullYear()}-${m}-${day}`;
}

export function lockIdFor(facilityId, date, slot) {
    // Must match the rule: slot.replace('[^A-Za-z0-9]+', '_')
    return `${facilityId}__${date}__${slot.replace(/[^A-Za-z0-9]+/g, "_")}`;
}

// Live map of locked slots for one booking type today:
//   { "<facility name>-<slot>": { status, userId } }
export function watchSlotLocks(type, onChange) {
    const q = query(
        collection(db, "slotLocks"),
        where("type", "==", type),
        where("date", "==", todayKey())
    );
    return onSnapshot(
        q,
        (snap) => {
            const next = {};
            snap.docs.forEach((d) => {
                const x = d.data();
                next[`${x.facility}-${x.slot}`] = { status: x.status, userId: x.userId };
            });
            onChange(next);
        },
        (err) => console.error("slotLocks listener failed:", err)
    );
}

// Returns { ok: true } or { ok: false, reason: "taken" | "error" }.
export async function bookSlot({ type, facilityId, facility, slot }) {
    try {
        const user = auth.currentUser;
        if (!user) return { ok: false, reason: "signin" };
        if (!facilityId || !facility || !slot) {
            console.error("bookSlot missing data:", { type, facilityId, facility, slot });
            return { ok: false, reason: "error" };
        }

        const date = todayKey();
        const lockId = lockIdFor(facilityId, date, slot);
        const bookingRef = doc(collection(db, "bookings"));
        const lockRef = doc(db, "slotLocks", lockId);

        const batch = writeBatch(db);
        batch.set(bookingRef, {
            userId: user.uid, userEmail: user.email, type, facility, slot,
            date, status: "pending", lockId, createdAt: serverTimestamp(),
        });
        batch.set(lockRef, {
            userId: user.uid, bookingId: bookingRef.id, type, facilityId,
            facility, slot, date, status: "pending", createdAt: serverTimestamp(),
        });
        await batch.commit();
        return { ok: true };
    } catch (err) {
        console.error("bookSlot failed:", err.code, err.message, err);
        return { ok: false, reason: err.code === "permission-denied" ? "denied" : "error" };
    }
}
// Cancel = mark booking cancelled AND free the slot, atomically.
export async function cancelBooking(booking) {
    const batch = writeBatch(db);
    batch.update(doc(db, "bookings", booking.id), { status: "cancelled" });
    if (booking.lockId) batch.delete(doc(db, "slotLocks", booking.lockId));
    await batch.commit();
}