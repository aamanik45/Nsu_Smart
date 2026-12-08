
import { db, auth } from "../firebase/config";
import {
    collection,
    doc,
    writeBatch,
    serverTimestamp,
    query,
    where,
    onSnapshot,
} from "firebase/firestore";

// Local date in YYYY-MM-DD format.
export function todayKey() {
    const d = new Date();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");

    return `${d.getFullYear()}-${m}-${day}`;
}

export function lockIdFor(facilityId, date, slot) {
    return `${facilityId}__${date}__${slot.replace(/[^A-Za-z0-9]+/g, "_")}`;
}

// Listen to locks for a particular date.
// The default keeps existing Medical/Counselling calls working.
export function watchSlotLocks(type, onChange, date = todayKey()) {
    const q = query(
        collection(db, "slotLocks"),
        where("type", "==", type),
        where("date", "==", date)
    );

    return onSnapshot(
        q,
        (snap) => {
            const next = {};

            snap.docs.forEach((d) => {
                const x = d.data();
                next[`${x.facility}-${x.slot}`] = {
                    status: x.status,
                    userId: x.userId,
                };
            });

            onChange(next);
        },
        (err) => console.error("slotLocks listener failed:", err)
    );
}

// Book a slot on the requested date.
// If date is omitted, existing callers continue booking today.
export async function bookSlot({
    type,
    facilityId,
    facility,
    slot,
    date = todayKey(),
}) {
    try {
        const user = auth.currentUser;

        if (!user) {
            return { ok: false, reason: "signin" };
        }

        if (
            !facilityId ||
            !facility ||
            !slot ||
            typeof date !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(date)
        ) {
            console.error("bookSlot missing or invalid data:", {
                type,
                facilityId,
                facility,
                slot,
                date,
            });

            return { ok: false, reason: "error" };
        }

        const lockId = lockIdFor(facilityId, date, slot);
        const bookingRef = doc(collection(db, "bookings"));
        const lockRef = doc(db, "slotLocks", lockId);

        const batch = writeBatch(db);

        batch.set(bookingRef, {
            userId: user.uid,
            userEmail: user.email,
            type,
            facility,
            slot,
            date,
            status: "pending",
            lockId,
            createdAt: serverTimestamp(),
        });

        batch.set(lockRef, {
            userId: user.uid,
            bookingId: bookingRef.id,
            type,
            facilityId,
            facility,
            slot,
            date,
            status: "pending",
            createdAt: serverTimestamp(),
        });

        await batch.commit();

        return { ok: true };
    } catch (err) {
        console.error("bookSlot failed:", err.code, err.message, err);

        return {
            ok: false,
            reason:
                err.code === "permission-denied"
                    ? "denied"
                    : "error",
        };
    }
}

// Cancel a booking and release its slot lock.
export async function cancelBooking(booking) {
    const batch = writeBatch(db);

    batch.update(doc(db, "bookings", booking.id), {
        status: "cancelled",
    });

    if (booking.lockId) {
        batch.delete(doc(db, "slotLocks", booking.lockId));
    }

    await batch.commit();
}
