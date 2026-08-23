import { useEffect, useState } from "react";
import { auth, db } from "../firebase/config";
import { collection, query, where, onSnapshot, orderBy, limit } from "firebase/firestore";
import { Link } from "react-router-dom";

import {
    Dumbbell, UtensilsCrossed, Stethoscope, MessageCircle,
    Calendar, CheckCircle, XCircle, Clock, ArrowRight, Zap, TrendingUp, Bell, ChevronRight, BookOpen, Hourglass
} from "lucide-react";


const facilities = [
    { title: "Sports Center", desc: "Book courts & gym", icon: <Dumbbell size={20} className="text-white" />, link: "/sports", gradient: "from-blue-500 to-blue-600", shadow: "shadow-blue-200" },
    { title: "Cafeteria", desc: "Find food & menus", icon: <UtensilsCrossed size={20} className="text-white" />, link: "/cafeteria", gradient: "from-teal-500 to-teal-600", shadow: "shadow-teal-200" },
    { title: "Medical", desc: "AI symptom checker", icon: <Stethoscope size={20} className="text-white" />, link: "/medical", gradient: "from-red-500 to-red-600", shadow: "shadow-red-200" },
    { title: "Counselling", desc: "Wellness support", icon: <MessageCircle size={20} className="text-white" />, link: "/counselling", gradient: "from-purple-500 to-purple-600", shadow: "shadow-purple-200" },
];

const typeConfig = {
    Sports: { color: "bg-blue-500", light: "bg-blue-50   text-blue-600", icon: <Dumbbell size={12} /> },
    Medical: { color: "bg-red-500", light: "bg-red-50    text-red-600", icon: <Stethoscope size={12} /> },
    Counselling: { color: "bg-purple-500", light: "bg-purple-50 text-purple-600", icon: <MessageCircle size={12} /> },
};

// Status now has 4 real states (pending/confirmed/declined/cancelled),
// not just confirmed — this used to only ever show confirmed bookings
// and hardcode a green "Confirmed" badge regardless of actual status.
const statusConfig = {
    confirmed: { label: "Confirmed", classes: "bg-green-50 text-green-600", icon: <CheckCircle size={10} /> },
    pending: { label: "Pending", classes: "bg-amber-50 text-amber-600", icon: <Hourglass size={10} /> },
    declined: { label: "Declined", classes: "bg-red-50 text-red-600", icon: <XCircle size={10} /> },
    cancelled: { label: "Cancelled", classes: "bg-gray-100 text-gray-500", icon: <XCircle size={10} /> },
};

function getGreeting() {
    const h = new Date().getHours();
    if (h < 12) return { text: "Good morning", emoji: "☀️" };
    if (h < 17) return { text: "Good afternoon", emoji: "🌤️" };
    return { text: "Good evening", emoji: "🌙" };
}

const today = new Date().toLocaleDateString("en-MY", {
    weekday: "long", year: "numeric", month: "long", day: "numeric"
});

export default function Dashboard() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [unreadNotifs, setUnreadNotifs] = useState(0);
    const user = auth.currentUser;
    const emailName = user?.email?.split("@")[0] || "Student";
    const displayName = emailName.charAt(0).toUpperCase() + emailName.slice(1);
    const greeting = getGreeting();

    useEffect(() => {
        if (!user) return;
        const q = query(
            collection(db, "bookings"),
            where("userId", "==", user.uid),
            orderBy("createdAt", "desc")
        );
        const unsub = onSnapshot(
            q,
            (snap) => {
                setBookings(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
                setLoading(false);
                setLoadError(false);
            },
            (err) => {
                // Previously unhandled — a failure here (e.g. a missing
                // Firestore index) left the page stuck on "Loading
                // bookings..." forever with no visible error.
                console.error("Dashboard bookings listener failed:", err);
                setLoading(false);
                setLoadError(true);
            }
        );
        return () => unsub();
    }, [user]);

    useEffect(() => {
        if (!user) return;
        const q = query(
            collection(db, "notifications", user.uid, "items"),
            orderBy("createdAt", "desc"),
            limit(30)
        );
        const unsub = onSnapshot(q, (snap) => {
            setUnreadNotifs(snap.docs.filter((d) => !d.data().read).length);
        });
        return () => unsub();
    }, [user]);

    const pending = bookings.filter((b) => b.status === "pending");
    const confirmed = bookings.filter((b) => b.status === "confirmed");
    // Most recent bookings regardless of status — a pending request the
    // student just made should show up immediately, not disappear until
    // an admin acts on it.
    const recent = bookings.slice(0, 4);

    return (
        <div className="min-h-screen bg-gray-50">

            {/* ── TOP HERO BANNER ── */}
            <div className="bg-[#0A1628] relative overflow-hidden">
                <div className="absolute top-0 right-0 w-72 h-72 bg-teal-500 opacity-10 rounded-full translate-x-24 -translate-y-24" />
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-500 opacity-10 rounded-full -translate-x-16 translate-y-16" />
                <div className="absolute top-1/2 right-1/4 w-32 h-32 bg-purple-500 opacity-5 rounded-full" />

                <div className="max-w-6xl mx-auto px-6 py-10 relative z-10">
                    <div className="flex items-center justify-between flex-wrap gap-4">

                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <span className="text-2xl">{greeting.emoji}</span>
                                <p className="text-blue-300 text-sm">{greeting.text}</p>
                            </div>
                            <h1 className="text-3xl sm:text-4xl font-bold text-white mb-1">
                                Welcome back, <span className="text-teal-400">{displayName}</span>
                            </h1>
                            <p className="text-blue-400 text-sm flex items-center gap-1">
                                <Calendar size={13} /> {today}
                            </p>
                        </div>

                        <div className="bg-white bg-opacity-5 border border-white border-opacity-10 rounded-2xl px-5 py-4 flex items-center gap-4 backdrop-blur-sm">
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center shadow-lg">
                                <span className="text-white font-bold text-lg">{displayName[0]}</span>
                            </div>
                            <div>
                                <p className="text-white font-semibold">{displayName}</p>
                                <p className="text-blue-300 text-xs">{user?.email}</p>
                                <span className="text-xs bg-teal-500 bg-opacity-20 text-teal-400 px-2 py-0.5 rounded-full mt-1 inline-block">
                                    NSU Student
                                </span>
                            </div>
                        </div>
                    </div>

                    {loadError && (
                        <div className="mt-6 bg-red-500 bg-opacity-10 border border-red-400 border-opacity-30 text-red-300 text-sm rounded-xl px-4 py-3">
                            Couldn't load your bookings right now. Please refresh, or try again shortly.
                        </div>
                    )}

                    {/* Stats inside banner */}
                    <div className="grid grid-cols-3 gap-4 mt-8 pb-2">
                        {[
                            { label: "Total Bookings", value: bookings.length, icon: <TrendingUp size={16} className="text-teal-400" />, color: "text-teal-400" },
                            { label: "Pending", value: pending.length, icon: <Hourglass size={16} className="text-amber-400" />, color: "text-amber-400" },
                            { label: "Confirmed", value: confirmed.length, icon: <CheckCircle size={16} className="text-green-400" />, color: "text-green-400" },
                        ].map((stat) => (
                            <div key={stat.label} className="bg-white bg-opacity-5 border border-white border-opacity-10 rounded-2xl px-5 py-4 backdrop-blur-sm">
                                <div className="flex items-center gap-2 mb-2">
                                    {stat.icon}
                                    <p className="text-blue-300 text-xs">{stat.label}</p>
                                </div>
                                <p className={`text-3xl font-bold ${stat.color}`}>
                                    {loading ? "—" : stat.value}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* ── MAIN CONTENT ── */}
            <div className="max-w-6xl mx-auto px-6 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                    {/* ── LEFT — Recent Bookings (2/3 width) ── */}
                    <div className="lg:col-span-2 space-y-6">

                        {/* Recent Bookings Card */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="px-6 py-5 border-b border-gray-50 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div className="w-1 h-5 bg-teal-500 rounded-full" />
                                    <h2 className="font-bold text-[#0A1628]">Recent Bookings</h2>
                                    {bookings.length > 0 && (
                                        <span className="bg-teal-100 text-teal-600 text-xs font-bold px-2 py-0.5 rounded-full">
                                            {bookings.length}
                                        </span>
                                    )}
                                </div>
                                <Link to="/bookings" className="text-xs text-teal-500 hover:text-teal-600 font-medium flex items-center gap-1 transition">
                                    View all <ChevronRight size={14} />
                                </Link>
                            </div>

                            <div className="divide-y divide-gray-50">
                                {loading && (
                                    <div className="px-6 py-10 text-center text-gray-300 text-sm">Loading bookings...</div>
                                )}

                                {!loading && !loadError && recent.length === 0 && (
                                    <div className="px-6 py-12 text-center">
                                        <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                                            <Calendar size={28} className="text-gray-200" />
                                        </div>
                                        <p className="text-gray-400 font-medium text-sm">No bookings yet</p>
                                        <p className="text-gray-300 text-xs mt-1">Book a facility to get started</p>
                                    </div>
                                )}

                                {recent.map((b) => {
                                    const cfg = typeConfig[b.type] || { color: "bg-gray-400", light: "bg-gray-50 text-gray-500", icon: <Calendar size={12} /> };
                                    const st = statusConfig[b.status] || statusConfig.cancelled;
                                    return (
                                        <div key={b.id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition">
                                            <div className="flex items-center gap-4">
                                                <div className={`w-10 h-10 rounded-xl ${cfg.color} flex items-center justify-center shadow-sm`}>
                                                    <span className="text-white">{cfg.icon}</span>
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-[#0A1628] text-sm">{b.facility}</p>
                                                    <div className="flex items-center gap-3 mt-0.5">
                                                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${cfg.light}`}>
                                                            {b.type}
                                                        </span>
                                                        <span className="text-xs text-gray-400 flex items-center gap-1">
                                                            <Clock size={10} /> {b.slot}
                                                        </span>
                                                        <span className="text-xs text-gray-400 flex items-center gap-1">
                                                            <Calendar size={10} /> {b.date}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <span className={`text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1 ${st.classes}`}>
                                                {st.icon} {st.label}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Quick Access Grid */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                            <div className="flex items-center gap-2 mb-5">
                                <div className="w-1 h-5 bg-blue-500 rounded-full" />
                                <h2 className="font-bold text-[#0A1628]">Quick Access</h2>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                {facilities.map((f) => (
                                    <Link key={f.title} to={f.link}>
                                        <div className={`bg-gradient-to-br ${f.gradient} rounded-2xl p-4 shadow-md ${f.shadow} hover:scale-105 transition-transform cursor-pointer`}>
                                            <div className="bg-white bg-opacity-20 rounded-xl w-10 h-10 flex items-center justify-center mb-3">
                                                {f.icon}
                                            </div>
                                            <p className="text-white font-bold text-sm">{f.title}</p>
                                            <p className="text-white text-opacity-70 text-xs mt-0.5">{f.desc}</p>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* ── RIGHT SIDEBAR ── */}
                    <div className="space-y-6">

                        {/* AI Features Card */}
                        <div className="bg-gradient-to-br from-[#0A1628] to-[#132042] rounded-2xl p-6 text-white shadow-lg">
                            <div className="flex items-center gap-2 mb-4">
                                <div className="bg-teal-500 bg-opacity-20 rounded-lg p-1.5">
                                    <Zap size={16} className="text-teal-400" />
                                </div>
                                <h3 className="font-bold text-sm">AI Features</h3>
                            </div>
                            <div className="space-y-3">
                                {[
                                    { label: "Food Finder", desc: "Search any food", color: "bg-teal-500", link: "/cafeteria" },
                                    { label: "Slot Suggester", desc: "Best sports times", color: "bg-blue-500", link: "/sports" },
                                    { label: "Symptom Check", desc: "First aid guidance", color: "bg-red-500", link: "/medical" },
                                    { label: "Wellness Bot", desc: "Mental health support", color: "bg-purple-500", link: "/counselling" },
                                ].map((item) => (
                                    <Link key={item.label} to={item.link}>
                                        <div className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white hover:bg-opacity-5 transition cursor-pointer mb-1">
                                            <div className={`w-2 h-2 rounded-full ${item.color}`} />
                                            <div className="flex-1">
                                                <p className="text-white text-xs font-semibold">{item.label}</p>
                                                <p className="text-blue-300 text-xs">{item.desc}</p>
                                            </div>
                                            <ArrowRight size={12} className="text-blue-400" />
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>

                        {/* Schedule Card */}
                        <Link to="/schedule">
                            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition cursor-pointer">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="bg-teal-50 rounded-xl p-2.5">
                                            <BookOpen size={20} className="text-teal-500" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-sm text-[#0A1628]">My Class Schedule</p>
                                            <p className="text-xs text-gray-400">Manage your timetable</p>
                                        </div>
                                    </div>
                                    <ArrowRight size={16} className="text-gray-300" />
                                </div>
                            </div>
                        </Link>

                        {/* Tips Card */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                            <div className="flex items-center gap-2 mb-4">
                                <div className="w-1 h-5 bg-yellow-400 rounded-full" />
                                <h3 className="font-bold text-[#0A1628] text-sm">Campus Tips</h3>
                            </div>
                            <div className="space-y-3">
                                {[
                                    { tip: "Book gym slots early — 7AM slots fill up fast!", icon: "🏋️" },
                                    { tip: "Cafeteria peak hours are 12-1PM. Beat the crowd!", icon: "🍽️" },
                                    { tip: "Medical walk-ins available 9AM-4PM daily.", icon: "🏥" },
                                    { tip: "Counselling is free and fully confidential.", icon: "💬" },
                                ].map((t, i) => (
                                    <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                                        <span className="text-lg">{t.icon}</span>
                                        <p className="text-xs text-gray-500 leading-relaxed">{t.tip}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Notification Card — now shows a real live unread count */}
                        <div className="bg-teal-500 rounded-2xl p-5 text-white shadow-lg shadow-teal-200">
                            <div className="flex items-center gap-2 mb-3">
                                <Bell size={16} className="text-white" />
                                <h3 className="font-bold text-sm">
                                    {unreadNotifs > 0 ? `${unreadNotifs} New Notification${unreadNotifs > 1 ? "s" : ""}` : "Stay Updated"}
                                </h3>
                            </div>
                            <p className="text-teal-100 text-xs leading-relaxed mb-4">
                                {unreadNotifs > 0
                                    ? "You have updates on your booking requests — check the bell icon in the top nav."
                                    : "You're all caught up. Booking confirmations and updates will show up here."}
                            </p>
                            <Link to="/bookings">
                                <button className="w-full bg-white text-teal-600 font-semibold text-sm py-2.5 rounded-xl hover:bg-teal-50 transition flex items-center justify-center gap-2">
                                    View My Bookings <ArrowRight size={14} />
                                </button>
                            </Link>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}