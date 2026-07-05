import { Link } from "react-router-dom";
import {
    Dumbbell, UtensilsCrossed, Stethoscope,
    MessageCircle, ArrowRight, ShieldCheck,
    Zap, Users, Star
} from "lucide-react";
import { auth } from "../firebase/config";

const facilities = [
    {
        title: "Sports Center",
        desc: "Book badminton, basketball, futsal courts and more. AI suggests the best available slots for you.",
        icon: <Dumbbell size={28} className="text-blue-500" />,
        link: "/sports",
        border: "border-blue-500",
        btn: "bg-blue-500 hover:bg-blue-600",
        bg: "bg-blue-50",
        tag: "AI Slot Suggestion",
        tagColor: "bg-blue-100 text-blue-600",
    },
    {
        title: "Cafeteria",
        desc: "Tell our AI what you feel like eating — it finds all stalls serving it with full menus and prices.",
        icon: <UtensilsCrossed size={28} className="text-teal-500" />,
        link: "/cafeteria",
        border: "border-teal-500",
        btn: "bg-teal-500 hover:bg-teal-600",
        bg: "bg-teal-50",
        tag: "AI Food Finder",
        tagColor: "bg-teal-100 text-teal-600",
    },
    {
        title: "Medical Center",
        desc: "Describe your symptoms and our AI gives first aid advice — and connects you to the right doctor if needed.",
        icon: <Stethoscope size={28} className="text-red-500" />,
        link: "/medical",
        border: "border-red-500",
        btn: "bg-red-500 hover:bg-red-600",
        bg: "bg-red-50",
        tag: "AI First Aid",
        tagColor: "bg-red-100 text-red-600",
    },
    {
        title: "Counselling Center",
        desc: "Talk to our AI wellness bot first — it listens, suggests coping strategies, and books a counsellor if needed.",
        icon: <MessageCircle size={28} className="text-purple-500" />,
        link: "/counselling",
        border: "border-purple-500",
        btn: "bg-purple-500 hover:bg-purple-600",
        bg: "bg-purple-50",
        tag: "AI Wellness Bot",
        tagColor: "bg-purple-100 text-purple-600",
    },
];

const stats = [
    { value: "4+", label: "Smart Facilities", icon: <Zap size={20} className="text-teal-500" /> },
    { value: "AI", label: "Powered Features", icon: <Star size={20} className="text-yellow-500" /> },
    { value: "24/7", label: "Always Available", icon: <ShieldCheck size={20} className="text-green-500" /> },
    { value: "NSU", label: "Students Only", icon: <Users size={20} className="text-blue-500" /> },
];

const steps = [
    { step: "01", title: "Sign Up", desc: "Create your account using your @northsouth.edu email address." },
    { step: "02", title: "Choose a Facility", desc: "Browse Sports, Cafeteria, Medical, or Counselling services." },
    { step: "03", title: "Let AI Help", desc: "Get smart suggestions, first aid advice, or find the right food." },
    { step: "04", title: "Book & Go", desc: "Confirm your slot or appointment in one tap. Simple as that." },
];

export default function Home() {
    const user = auth.currentUser;

    return (
        <div className="min-h-screen bg-white">

            {/* ── HERO ── */}
            <section className="bg-[#0A1628] text-white relative overflow-hidden">
                {/* Decorative circles */}
                <div className="absolute top-0 right-0 w-96 h-96 bg-teal-500 opacity-5 rounded-full translate-x-32 -translate-y-32" />
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500 opacity-5 rounded-full -translate-x-20 translate-y-20" />

                <div className="max-w-5xl mx-auto px-6 py-24 text-center relative z-10">
                    {/* Badge */}
                    <div className="inline-flex items-center gap-2 bg-teal-500 bg-opacity-10 border border-teal-500 border-opacity-30 text-teal-400 text-xs font-semibold px-4 py-1.5 rounded-full mb-6">
                        <Zap size={12} /> AI-Powered Campus Companion
                    </div>

                    <h1 className="text-5xl sm:text-6xl font-bold leading-tight mb-6">
                        Your Smart Gateway<br />
                        to <span className="text-teal-400">Campus Life</span>
                    </h1>

                    <p className="text-blue-200 text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
                        NSU Smart brings all university services into one intelligent app —
                        book facilities, find food, get medical guidance, and access wellness support.
                    </p>

                    <div className="flex items-center justify-center gap-4 flex-wrap">
                        {user ? (
                            <Link to="/dashboard">
                                <button className="bg-teal-500 hover:bg-teal-600 text-white font-semibold px-8 py-3.5 rounded-full transition flex items-center gap-2 shadow-lg shadow-teal-500/20">
                                    Go to Dashboard <ArrowRight size={18} />
                                </button>
                            </Link>
                        ) : (
                            <>
                                <Link to="/signup">
                                    <button className="bg-teal-500 hover:bg-teal-600 text-white font-semibold px-8 py-3.5 rounded-full transition flex items-center gap-2 shadow-lg shadow-teal-500/20">
                                        Get Started <ArrowRight size={18} />
                                    </button>
                                </Link>
                                <Link to="/login">
                                    <button className="border border-white border-opacity-20 hover:border-opacity-40 text-white font-semibold px-8 py-3.5 rounded-full transition">
                                        Login
                                    </button>
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </section>

            {/* ── STATS BAR ── */}
            <section className="bg-white border-b border-gray-100">
                <div className="max-w-5xl mx-auto px-6 py-8 grid grid-cols-2 sm:grid-cols-4 gap-6">
                    {stats.map((s) => (
                        <div key={s.label} className="flex items-center gap-3">
                            <div className="bg-gray-50 rounded-xl p-2.5">{s.icon}</div>
                            <div>
                                <p className="text-2xl font-bold text-[#0A1628]">{s.value}</p>
                                <p className="text-xs text-gray-400">{s.label}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* ── FACILITIES ── */}
            <section className="bg-gray-50 py-20 px-6">
                <div className="max-w-5xl mx-auto">
                    <div className="text-center mb-12">
                        <p className="text-teal-500 text-sm font-semibold uppercase tracking-widest mb-2">What We Offer</p>
                        <h2 className="text-4xl font-bold text-[#0A1628] mb-3">All Facilities. One App.</h2>
                        <p className="text-gray-400 max-w-xl mx-auto text-sm">Every service you need on campus — powered by AI to make your life easier.</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {facilities.map((f) => (
                            <div
                                key={f.title}
                                className={`bg-white rounded-2xl p-6 border border-gray-100 border-t-4 ${f.border} shadow-sm hover:shadow-md transition group`}
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div className={`${f.bg} rounded-xl p-3`}>
                                        {f.icon}
                                    </div>
                                    <span className={`text-xs font-semibold px-3 py-1 rounded-full ${f.tagColor}`}>
                                        {f.tag}
                                    </span>
                                </div>
                                <h3 className="text-lg font-bold text-[#0A1628] mb-2">{f.title}</h3>
                                <p className="text-gray-400 text-sm mb-5 leading-relaxed">{f.desc}</p>
                                <Link to={user ? f.link : "/login"}>
                                    <button className={`${f.btn} text-white text-sm font-semibold px-5 py-2.5 rounded-full flex items-center gap-2 transition`}>
                                        Explore <ArrowRight size={14} />
                                    </button>
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── HOW IT WORKS ── */}
            <section className="bg-white py-20 px-6">
                <div className="max-w-5xl mx-auto">
                    <div className="text-center mb-12">
                        <p className="text-teal-500 text-sm font-semibold uppercase tracking-widest mb-2">Simple Process</p>
                        <h2 className="text-4xl font-bold text-[#0A1628] mb-3">How It Works</h2>
                        <p className="text-gray-400 text-sm">Get started in minutes — no complicated steps.</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
                        {steps.map((s, i) => (
                            <div key={s.step} className="relative text-center">
                                {/* Connector line */}
                                {i < steps.length - 1 && (
                                    <div className="hidden sm:block absolute top-8 left-1/2 w-full h-px bg-gray-100 z-0" />
                                )}
                                <div className="relative z-10">
                                    <div className="w-16 h-16 rounded-2xl bg-[#0A1628] text-white text-xl font-bold flex items-center justify-center mx-auto mb-4 shadow-sm">
                                        {s.step}
                                    </div>
                                    <h3 className="font-bold text-[#0A1628] mb-1">{s.title}</h3>
                                    <p className="text-gray-400 text-xs leading-relaxed">{s.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── CTA BANNER ── */}
            <section className="bg-[#0A1628] py-16 px-6 text-center">
                <div className="max-w-2xl mx-auto">
                    <h2 className="text-3xl font-bold text-white mb-3">
                        Ready to experience <span className="text-teal-400">NSU Smart?</span>
                    </h2>
                    <p className="text-blue-200 text-sm mb-8">
                        Join NSU students already using the smarter way to manage campus life.
                    </p>
                    {user ? (
                        <Link to="/dashboard">
                            <button className="bg-teal-500 hover:bg-teal-600 text-white font-semibold px-8 py-3.5 rounded-full transition flex items-center gap-2 mx-auto">
                                Go to Dashboard <ArrowRight size={18} />
                            </button>
                        </Link>
                    ) : (
                        <Link to="/signup">
                            <button className="bg-teal-500 hover:bg-teal-600 text-white font-semibold px-8 py-3.5 rounded-full transition flex items-center gap-2 mx-auto shadow-lg shadow-teal-500/20">
                                Create Free Account <ArrowRight size={18} />
                            </button>
                        </Link>
                    )}
                </div>
            </section>

            {/* ── FOOTER ── */}
            <footer className="bg-white border-t border-gray-100 py-6 px-6">
                <div className="max-w-5xl mx-auto flex items-center justify-between flex-wrap gap-4">
                    <p className="text-sm font-bold text-[#0A1628]">NSU Smart</p>
                    <p className="text-xs text-gray-300">© 2026 North South University. All rights reserved.</p>
                    <div className="flex gap-4 text-xs text-gray-400">
                        <Link to="/login" className="hover:text-teal-500 transition">Login</Link>
                        <Link to="/signup" className="hover:text-teal-500 transition">Sign Up</Link>
                        <Link to="/bookings" className="hover:text-teal-500 transition">My Bookings</Link>
                    </div>
                </div>
            </footer>

        </div>
    );
}