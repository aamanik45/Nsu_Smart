import { useEffect, useState } from "react";
import { db, auth } from "../firebase/config";
import {
    collection, query, where, orderBy,
    onSnapshot
} from "firebase/firestore";
import { cancelBooking } from "../utils/slotLocks";
import {
    Calendar, Clock, CheckCircle,
    XCircle, Dumbbell, Stethoscope,
    MessageCircle, Loader, Hourglass
} from "lucide-react";

const typeConfig = {
    Sports: {
        icon: <Dumbbell size={20} className="text-blue-500" />,
        color: "border-blue-500",
        badge: "bg-blue-100 text-blue-700",
    },
    Medical: {
        icon: <Stethoscope size={20} className="text-red-500" />,
        color: "border-red-500",
        badge: "bg-red-100 text-red-700",
    },
    Counselling: {
        icon: <MessageCircle size={20} className="text-purple-500" />,
        color: "border-purple-500",
        badge: "bg-purple-100 text-purple-700",
    },
};

export default function MyBookings() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [cancelling, setCancelling] = useState(null);

    useEffect(() => {
        const user = auth.currentUser;
        if (!user) return;

        const q = query(
            collection(db, "bookings"),
            where("userId", "==", user.uid),
            orderBy("createdAt", "desc")
        );

        const unsub = onSnapshot(
            q,
            (snapshot) => {
                const data = snapshot.docs.map((doc) => ({
                    id: doc.id,
                    ...doc.data(),
                }));
                setBookings(data);
                setLoading(false);
                setLoadError(false);
            },
            (err) => {
                // Previously unhandled — a missing Firestore index (or
                // any other listener failure) left this page stuck on
                // the loading spinner forever with no visible error.
                console.error("MyBookings listener failed:", err);
                setLoading(false);
                setLoadError(true);
            }
        );

        return () => unsub();
    }, []);

    const handleCancel = async (booking) => {
        setCancelling(booking.id);
        try {
            await cancelBooking(booking); // frees the slot for others too
        } catch (err) {
            console.error("Error cancelling:", err);
        } finally {
            setCancelling(null);
        }
    };

    const pending = bookings.filter((b) => b.status === "pending");
    const active = bookings.filter((b) => b.status === "confirmed");
    const declined = bookings.filter((b) => b.status === "declined");
    const cancelled = bookings.filter((b) => b.status === "cancelled");

    const renderBookingRow = (b, { showCancel, opacity }) => {
        const cfg = typeConfig[b.type] || typeConfig.Sports;
        return (
            <div
                key={b.id}
                className={`bg-white rounded-2xl shadow-md p-5 border-l-4 ${cfg.color} flex items-center justify-between ${opacity ? "opacity-60" : ""}`}
            >
                <div className="flex items-center gap-4">
                    <div className="bg-gray-50 rounded-xl p-3">
                        {cfg.icon}
                    </div>
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${cfg.badge}`}>
                                {b.type}
                            </span>
                        </div>
                        <p className={`font-bold text-[#0A1628] ${opacity ? "line-through" : ""}`}>{b.facility}</p>
                        <div className="flex items-center gap-3 mt-1 text-sm text-gray-400">
                            <span className="flex items-center gap-1">
                                <Calendar size={12} /> {b.date}
                            </span>
                            <span className="flex items-center gap-1">
                                <Clock size={12} /> {b.slot}
                            </span>
                        </div>
                    </div>
                </div>
                {showCancel && (
                    <button
                        onClick={() => handleCancel(b)}
                        disabled={cancelling === b.id}
                        className="text-sm text-red-400 hover:text-red-600 border border-red-200 hover:border-red-400 px-4 py-2 rounded-xl transition disabled:opacity-50 flex items-center gap-1"
                    >
                        {cancelling === b.id
                            ? <Loader size={14} className="animate-spin" />
                            : <XCircle size={14} />}
                        Cancel
                    </button>
                )}
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-[#F0F9FF]">
            <div className="bg-[#0A1628] text-white py-12 px-6 text-center">
                <div className="flex items-center justify-center gap-3 mb-3">
                    <Calendar size={36} className="text-teal-400" />
                    <h1 className="text-4xl font-bold">My Bookings</h1>
                </div>
                <p className="text-blue-200 text-sm">All your upcoming appointments and reservations</p>
            </div>

            <div className="max-w-3xl mx-auto px-6 py-10">

                {loading && (
                    <div className="flex items-center justify-center py-20 text-gray-400 gap-2">
                        <Loader size={20} className="animate-spin" />
                        Loading your bookings...
                    </div>
                )}

                {loadError && (
                    <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-5 py-4 mb-6">
                        Couldn't load your bookings right now. Please refresh, or try again shortly.
                    </div>
                )}

                {!loading && !loadError && bookings.length === 0 && (
                    <div className="text-center py-20">
                        <Calendar size={48} className="text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-400 text-lg font-medium">No bookings yet</p>
                        <p className="text-gray-300 text-sm mt-1">Book a sports slot, medical appointment, or counselling session to see them here.</p>
                    </div>
                )}

                {/* Pending Requests */}
                {pending.length > 0 && (
                    <div className="mb-8">
                        <h2 className="text-lg font-bold text-[#0A1628] mb-4 flex items-center gap-2">
                            <Hourglass size={18} className="text-amber-500" />
                            Pending Approval ({pending.length})
                        </h2>
                        <div className="space-y-4">
                            {pending.map((b) => renderBookingRow(b, { showCancel: true, opacity: false }))}
                        </div>
                    </div>
                )}

                {/* Confirmed */}
                {active.length > 0 && (
                    <div className="mb-8">
                        <h2 className="text-lg font-bold text-[#0A1628] mb-4 flex items-center gap-2">
                            <CheckCircle size={18} className="text-green-500" />
                            Confirmed ({active.length})
                        </h2>
                        <div className="space-y-4">
                            {active.map((b) => renderBookingRow(b, { showCancel: true, opacity: false }))}
                        </div>
                    </div>
                )}

                {/* Declined */}
                {declined.length > 0 && (
                    <div className="mb-8">
                        <h2 className="text-lg font-bold text-gray-500 mb-4 flex items-center gap-2">
                            <XCircle size={18} className="text-red-400" />
                            Declined ({declined.length})
                        </h2>
                        <div className="space-y-3">
                            {declined.map((b) => renderBookingRow(b, { showCancel: false, opacity: true }))}
                        </div>
                    </div>
                )}

                {/* Cancelled */}
                {cancelled.length > 0 && (
                    <div>
                        <h2 className="text-lg font-bold text-gray-400 mb-4 flex items-center gap-2">
                            <XCircle size={18} className="text-gray-400" />
                            Cancelled ({cancelled.length})
                        </h2>
                        <div className="space-y-3">
                            {cancelled.map((b) => (
                                <div key={b.id} className="bg-white rounded-2xl p-5 border border-gray-100 opacity-50 flex items-center justify-between">
                                    <div>
                                        <p className="font-semibold text-gray-400 line-through">{b.facility}</p>
                                        <p className="text-sm text-gray-300">{b.date} • {b.slot} • {b.type}</p>
                                    </div>
                                    <span className="text-xs bg-gray-100 text-gray-400 px-3 py-1 rounded-full">Cancelled</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}