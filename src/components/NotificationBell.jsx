import { useState, useEffect } from "react";
import { Bell, CheckCircle2, XCircle, X, Trash2 } from "lucide-react";
import { auth, db } from "../firebase/config";
import { onAuthStateChanged } from "firebase/auth";
import {
    collection, query, orderBy, limit, onSnapshot,
    doc, updateDoc, deleteDoc, getDocs, writeBatch
} from "firebase/firestore";

export default function NotificationBell() {
    const [items, setItems] = useState([]);
    const [open, setOpen] = useState(false);
    const [clearing, setClearing] = useState(false);
    const [uid, setUid] = useState(auth.currentUser?.uid || null);

    // auth.currentUser can be null for a moment after a page load,
    // so follow the login state instead of reading it once.
    useEffect(() => {
        const unsub = onAuthStateChanged(auth, (user) => setUid(user ? user.uid : null));
        return () => unsub();
    }, []);

    useEffect(() => {
        if (!uid) {
            setItems([]);
            return;
        }
        const q = query(
            collection(db, "notifications", uid, "items"),
            orderBy("createdAt", "desc"),
            limit(30)
        );
        const unsub = onSnapshot(
            q,
            (snap) => {
                setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
            },
            (err) => console.error("Notifications listener failed:", err)
        );
        return () => unsub();
    }, [uid]);

    if (!uid) return null;

    const unread = items.filter((i) => !i.read).length;

    const markRead = async (id) => {
        try {
            await updateDoc(doc(db, "notifications", uid, "items", id), { read: true });
        } catch (err) {
            console.error("Mark read failed:", err);
        }
    };

    const removeOne = async (e, id) => {
        e.stopPropagation(); // don't also trigger "mark as read"
        try {
            await deleteDoc(doc(db, "notifications", uid, "items", id));
        } catch (err) {
            console.error("Delete notification failed:", err);
        }
    };

    const clearAll = async () => {
        setClearing(true);
        try {
            const snap = await getDocs(collection(db, "notifications", uid, "items"));
            // Firestore batches hold at most 500 writes, so delete in chunks.
            for (let i = 0; i < snap.docs.length; i += 400) {
                const batch = writeBatch(db);
                snap.docs.slice(i, i + 400).forEach((d) => batch.delete(d.ref));
                await batch.commit();
            }
        } catch (err) {
            console.error("Clear notifications failed:", err);
        } finally {
            setClearing(false);
        }
    };

    return (
        <div className="relative">
            <button
                onClick={() => setOpen((o) => !o)}
                className="relative bg-white bg-opacity-10 hover:bg-opacity-20 p-2 rounded-full transition"
            >
                <Bell size={18} className="text-white" />
                {unread > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                        {unread}
                    </span>
                )}
            </button>

            {open && (
                <>
                    {/* Click-away layer */}
                    <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-100 z-50 max-h-96 overflow-y-auto">
                        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                            <span className="font-semibold text-sm text-[#0A1628]">Notifications</span>
                            {items.length > 0 && (
                                <button
                                    onClick={clearAll}
                                    disabled={clearing}
                                    className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700 disabled:opacity-50 transition"
                                >
                                    <Trash2 size={13} />
                                    {clearing ? "Clearing..." : "Clear all"}
                                </button>
                            )}
                        </div>

                        {items.length === 0 && (
                            <p className="text-center text-gray-400 text-sm py-8">No notifications yet</p>
                        )}

                        {items.map((n) => (
                            <div
                                key={n.id}
                                onClick={() => markRead(n.id)}
                                className={`w-full text-left px-4 py-3 flex gap-3 border-b border-gray-50 hover:bg-gray-50 transition cursor-pointer ${!n.read ? "bg-blue-50" : ""}`}
                            >
                                {n.type === "booking_confirmed" ? (
                                    <CheckCircle2 size={18} className="text-green-500 shrink-0 mt-0.5" />
                                ) : (
                                    <XCircle size={18} className="text-red-500 shrink-0 mt-0.5" />
                                )}
                                <div className="flex-1 min-w-0">
                                    <p className={`text-sm ${!n.read ? "font-semibold" : "font-medium"} text-[#0A1628]`}>{n.title}</p>
                                    <p className="text-xs text-gray-400 mt-0.5">{n.message}</p>
                                </div>
                                <button
                                    onClick={(e) => removeOne(e, n.id)}
                                    title="Remove"
                                    className="text-gray-300 hover:text-red-500 shrink-0 self-start transition"
                                >
                                    <X size={15} />
                                </button>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}