import { useState, useRef, useEffect } from "react";
import { MessageCircle, Send, Calendar, Heart } from "lucide-react";
import { db, auth } from "../firebase/config";
import {
    collection, addDoc, serverTimestamp,
    query, where, onSnapshot,
} from "firebase/firestore";

const counsellors = [
    { name: "Ms. Nadia Hassan", specialty: "Stress & Anxiety", slots: ["10:00 AM", "12:00 PM", "3:00 PM"] },
    { name: "Mr. Daniel Lim", specialty: "Academic Pressure", slots: ["9:00 AM", "11:00 AM", "2:00 PM"] },
    { name: "Dr. Priya Nair", specialty: "Depression & Mood", slots: ["10:00 AM", "1:00 PM", "4:00 PM"] },
];

const todayKey = new Date().toLocaleDateString("en-MY");

export default function Counselling() {
    const [messages, setMessages] = useState([
        { from: "bot", text: "Hi! I'm your NSU Smart wellness assistant 🌿 I'm here to listen and help. Whether you need quick tips or want to talk to a counsellor — I've got you. How are you feeling today?" },
    ]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [showBooking, setShowBooking] = useState(false);
    const [selectedCounsellor, setSelectedCounsellor] = useState(counsellors[0]);
    const [crisisText, setCrisisText] = useState(null);
    const [slotState, setSlotState] = useState({});
    const bottomRef = useRef(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, loading]);

    // Live listener across all counsellors.
    useEffect(() => {
        const q = query(
            collection(db, "bookings"),
            where("type", "==", "Counselling"),
            where("date", "==", todayKey),
            where("status", "in", ["pending", "confirmed"])
        );
        const unsub = onSnapshot(q, (snapshot) => {
            const next = {};
            snapshot.docs.forEach((doc) => {
                const d = doc.data();
                next[`${d.facility}-${d.slot}`] = { status: d.status, userId: d.userId };
            });
            setSlotState(next);
        });
        return () => unsub();
    }, []);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg = { from: "user", text: input };
        setMessages((prev) => [...prev, userMsg]);
        const currentInput = input;
        setInput("");
        setLoading(true);

        try {
            const user = auth.currentUser;
            if (!user) {
                setMessages((prev) => [...prev, { from: "bot", text: "Please sign in again." }]);
                setLoading(false);
                return;
            }
            const idToken = await user.getIdToken();

            const history = [...messages, userMsg]
                .slice(-6)
                .map((m) => ({ role: m.from === "user" ? "user" : "bot", text: m.text }));

            const response = await fetch("/api/wellnessBot", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${idToken}`,
                },
                body: JSON.stringify({ message: currentInput, history }),
            });

            if (!response.ok) throw new Error(`Server returned ${response.status}`);

            const data = await response.json();
            setMessages((prev) => [...prev, { from: "bot", text: data.message }]);

            if (data.showCrisisResources) {
                setCrisisText(data.crisisResourceText);
                setShowBooking(true);
            }
        } catch (err) {
            console.error(err);
            setMessages((prev) => [...prev, { from: "bot", text: "Sorry, I couldn't respond right now. Please try again, or book a counsellor directly below." }]);
        } finally {
            setLoading(false);
        }
    };

    const handleBook = async (slot) => {
        try {
            await addDoc(collection(db, "bookings"), {
                userId: auth.currentUser?.uid,
                userEmail: auth.currentUser?.email,
                type: "Counselling",
                facility: selectedCounsellor.name,
                slot: slot,
                date: todayKey,
                status: "pending",
                createdAt: serverTimestamp(),
            });
            setMessages((prev) => [...prev, {
                from: "bot",
                text: `Your request for ${selectedCounsellor.name} at ${slot} has been sent — you'll be notified once it's confirmed 💙`,
            }]);
        } catch (err) {
            console.error("Error saving booking:", err);
        }
    };

    const myUid = auth.currentUser?.uid;

    return (
        <div className="min-h-screen bg-[#F0F9FF]">
            <div className="bg-[#0A1628] text-white py-12 px-6 text-center">
                <div className="flex items-center justify-center gap-3 mb-3">
                    <MessageCircle size={36} className="text-purple-400" />
                    <h1 className="text-4xl font-bold">Counselling Center</h1>
                </div>
                <p className="text-blue-200 text-sm">AI first-support + counsellor booking when you need it</p>
            </div>

            <div className="max-w-2xl mx-auto px-6 py-10">

                {/* Chat Box */}
                <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden mb-4">
                    <div className="bg-purple-500 px-6 py-4 flex items-center gap-3">
                        <div className="bg-white rounded-full p-1.5">
                            <MessageCircle size={18} className="text-purple-500" />
                        </div>
                        <div>
                            <p className="font-semibold text-white text-sm">NSU Wellness Bot</p>
                            <p className="text-purple-200 text-xs">Always here to listen 🌿</p>
                        </div>
                        <div className="ml-auto flex items-center gap-1">
                            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                            <span className="text-xs text-purple-200">Online</span>
                        </div>
                    </div>

                    <div className="h-96 overflow-y-auto p-4 space-y-3 bg-gray-50">
                        {messages.map((msg, i) => (
                            <div key={i} className={`flex ${msg.from === "user" ? "justify-end" : "justify-start"}`}>
                                <div className={`max-w-sm px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${msg.from === "user"
                                    ? "bg-purple-500 text-white rounded-tr-none"
                                    : "bg-white text-gray-700 shadow-sm rounded-tl-none border border-gray-100"
                                    }`}>
                                    {msg.text}
                                </div>
                            </div>
                        ))}
                        {loading && (
                            <div className="flex justify-start">
                                <div className="bg-white px-4 py-3 rounded-2xl rounded-tl-none shadow-sm border border-gray-100">
                                    <div className="flex gap-1">
                                        <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"></div>
                                        <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce delay-100"></div>
                                        <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce delay-200"></div>
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={bottomRef} />
                    </div>

                    <div className="px-4 pt-3 pb-2 flex flex-wrap gap-2 border-t border-gray-100">
                        {["I feel stressed", "I can't focus", "I feel sad", "I'm homesick", "I feel anxious", "I can't sleep"].map((s) => (
                            <button
                                key={s}
                                onClick={() => setInput(s)}
                                className="text-xs bg-purple-50 text-purple-500 border border-purple-200 px-3 py-1.5 rounded-full hover:bg-purple-500 hover:text-white transition"
                            >
                                {s}
                            </button>
                        ))}
                    </div>

                    <form onSubmit={handleSend} className="flex gap-2 p-4 border-t border-gray-100 bg-white">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Type how you're feeling..."
                            className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
                            disabled={loading}
                        />
                        <button
                            type="submit"
                            disabled={loading || !input.trim()}
                            className="bg-purple-500 hover:bg-purple-600 text-white p-2.5 rounded-xl transition disabled:opacity-50"
                        >
                            <Send size={18} />
                        </button>
                    </form>
                </div>

                {/* Crisis Resources Banner */}
                {crisisText && (
                    <div className="bg-red-50 border-2 border-red-300 rounded-2xl p-4 mb-4 flex items-start gap-3">
                        <Heart size={22} className="text-red-500 shrink-0 mt-0.5" />
                        <p className="text-red-700 font-semibold text-sm">{crisisText}</p>
                    </div>
                )}

                {/* Booking Section — live locked slots */}
                {messages.length > 1 && (
                    <div className="bg-white rounded-2xl shadow-md p-6 border-t-4 border-purple-500">
                        {!showBooking ? (
                            <button
                                onClick={() => setShowBooking(true)}
                                className="w-full border-2 border-dashed border-gray-200 text-gray-400 hover:border-purple-400 hover:text-purple-500 rounded-xl py-3 text-sm font-medium transition"
                            >
                                Want to talk to someone? Book a counsellor session →
                            </button>
                        ) : (
                            <div>
                                <h3 className="font-bold text-[#0A1628] mb-1 flex items-center gap-2">
                                    <Calendar size={16} className="text-purple-500" />
                                    Book a Session
                                </h3>
                                <p className="text-xs text-gray-500 mb-3 mt-2 font-medium">Choose a counsellor:</p>
                                <div className="flex flex-wrap gap-2 mb-4">
                                    {counsellors.map((c) => (
                                        <button
                                            key={c.name}
                                            onClick={() => setSelectedCounsellor(c)}
                                            className={`text-xs px-3 py-2 rounded-xl border transition text-left ${selectedCounsellor.name === c.name
                                                ? "bg-purple-500 text-white border-purple-500"
                                                : "bg-gray-50 text-gray-600 border-gray-200 hover:border-purple-300"
                                                }`}
                                        >
                                            <div className="font-semibold">{c.name}</div>
                                            <div className="opacity-80">{c.specialty}</div>
                                        </button>
                                    ))}
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {selectedCounsellor.slots.map((slot) => {
                                        const key = `${selectedCounsellor.name}-${slot}`;
                                        const state = slotState[key];
                                        const isMine = state && state.userId === myUid;
                                        const isPendingMine = isMine && state.status === "pending";
                                        const isConfirmedMine = isMine && state.status === "confirmed";
                                        const isTakenByOther = state && !isMine;
                                        const locked = !!state;

                                        let classes = "px-4 py-2 rounded-xl text-sm font-medium border transition ";
                                        let label = slot;
                                        if (isConfirmedMine) {
                                            classes += "bg-green-500 text-white border-green-500";
                                            label = `${slot} ✓`;
                                        } else if (isPendingMine) {
                                            classes += "bg-amber-50 text-amber-600 border-amber-300";
                                            label = `${slot} · Pending`;
                                        } else if (isTakenByOther) {
                                            classes += "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed";
                                        } else {
                                            classes += "bg-purple-50 text-purple-600 border-purple-200 hover:bg-purple-500 hover:text-white";
                                        }

                                        return (
                                            <button
                                                key={slot}
                                                onClick={() => !locked && handleBook(slot)}
                                                disabled={locked}
                                                className={classes}
                                            >
                                                {label}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                <p className="text-center text-xs text-gray-400 mt-6">
                    🔒 Private & confidential. This AI is a first step, not a replacement for a real counsellor.
                </p>
            </div>
        </div>
    );
}