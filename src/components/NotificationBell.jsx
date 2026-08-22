import { useState, useEffect } from "react";
import { Bell, CheckCircle2, XCircle } from "lucide-react";
import { auth, db } from "../firebase/config";
import { collection, query, orderBy, limit, onSnapshot, doc, updateDoc } from "firebase/firestore";

export default function NotificationBell() {
    const [items, setItems] = useState([]);
    const [open, setOpen] = useState(false);
    const uid = auth.currentUser?.uid;

    useEffect(() => {
        if (!uid) return;
        const q = query(
            collection(db, "notifications", uid, "items"),
            orderBy("createdAt", "desc"),
            limit(30)
        );
        const unsub = onSnapshot(q, (snap) => {
            setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        });
        return () => unsub();
    }, [uid]);

    if (!uid) return null;

    const unread = items.filter((i) => !i.read).length;

    const markRead = async (id) => {
        await updateDoc(doc(db, "notifications", uid, "items", id), { read: true });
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
                        <div className="px-4 py-3 border-b border-gray-100 font-semibold text-sm text-[#0A1628]">
                            Notifications
                        </div>
                        {items.length === 0 && (
                            <p className="text-center text-gray-400 text-sm py-8">No notifications yet</p>
                        )}
                        {items.map((n) => (
                            <button
                                key={n.id}
                                onClick={() => markRead(n.id)}
                                className={`w-full text-left px-4 py-3 flex gap-3 border-b border-gray-50 hover:bg-gray-50 transition ${!n.read ? "bg-blue-50" : ""}`}
                            >
                                {n.type === "booking_confirmed" ? (
                                    <CheckCircle2 size={18} className="text-green-500 shrink-0 mt-0.5" />
                                ) : (
                                    <XCircle size={18} className="text-red-500 shrink-0 mt-0.5" />
                                )}
                                <div>
                                    <p className={`text-sm ${!n.read ? "font-semibold" : "font-medium"} text-[#0A1628]`}>{n.title}</p>
                                    <p className="text-xs text-gray-400 mt-0.5">{n.message}</p>
                                </div>
                            </button>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}