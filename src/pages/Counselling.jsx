import { useState, useRef, useEffect } from "react";
import { MessageCircle, Send, Calendar, CheckCircle } from "lucide-react";
import { db, auth } from "../firebase/config";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

const counsellors = [
    { name: "Ms. Nadia Hassan", specialty: "Stress & Anxiety", slots: ["10:00 AM", "12:00 PM", "3:00 PM"] },
    { name: "Mr. Daniel Lim", specialty: "Academic Pressure", slots: ["9:00 AM", "11:00 AM", "2:00 PM"] },
    { name: "Dr. Priya Nair", specialty: "Depression & Mood", slots: ["10:00 AM", "1:00 PM", "4:00 PM"] },
];

const counsellorMap = {
    anxiety: counsellors[0],
    mood: counsellors[2],
    academic: counsellors[1],
};

const severityMap = [
    {
        keywords: ["tired", "bored", "unmotivated", "lazy", "procrastinat"],
        severity: "mild",
        reply: "Feeling unmotivated is totally normal, especially mid-semester! Here are some quick tips 👇",
        tips: ["Break tasks into tiny 10-minute chunks", "Use Pomodoro: 25 min focus, 5 min break", "Change your study environment", "Reward yourself after small wins", "Find an accountability buddy"],
        followUp: null,
    },
    {
        keywords: ["distracted", "focus", "concentrate", "attention"],
        severity: "mild",
        reply: "Struggling to focus is super common. Try these strategies 👇",
        tips: ["Put your phone in another room", "Use website blockers while studying", "Study in 25-minute focused sprints", "Write distracting thoughts on paper to clear your mind", "Start with your hardest task first"],
        followUp: null,
    },
    {
        keywords: ["homesick", "miss home", "miss family"],
        severity: "mild",
        reply: "Homesickness is one of the most common feelings for university students 💙 Here's what helps 👇",
        tips: ["Schedule regular video calls with family", "Bring comfort items to your room", "Join clubs to build a campus community", "Explore your new city", "Write messages to loved ones when you miss them"],
        followUp: null,
    },
    {
        keywords: ["stress", "stressed", "pressure", "overwhelmed", "burden"],
        severity: "moderate",
        reply: "Feeling overwhelmed is genuinely hard. Here are strategies that help right now 💙",
        tips: ["Take 5 slow deep breaths — inhale 4, hold 4, exhale 4", "Write everything on your mind on paper", "Focus on just ONE task today", "Go for a 15-minute walk outside", "Talk to someone you trust"],
        followUp: "anxiety",
    },
    {
        keywords: ["exam", "study", "fail", "grade", "cgpa", "academic", "test"],
        severity: "moderate",
        reply: "Academic pressure is real and valid 📚 Here's what actually works 👇",
        tips: ["Make a realistic study schedule", "Focus on understanding, not memorising", "Form a small study group", "Sleep at least 7 hours — it consolidates memory", "Talk to your lecturer — they want you to succeed"],
        followUp: "academic",
    },
    {
        keywords: ["anxious", "anxiety", "nervous", "panic", "worry", "worried"],
        severity: "moderate",
        reply: "Anxiety is your body's stress response — it's normal but can feel overwhelming 🌿",
        tips: ["Try 5-4-3-2-1 grounding: name 5 things you see, 4 you hear, 3 you touch", "Avoid caffeine — it amplifies anxiety", "Ask yourself: 'Is this a fact or a fear?'", "Limit news and social media", "Exercise regularly — it's one of the best anxiety reducers"],
        followUp: "anxiety",
    },
    {
        keywords: ["sleep", "insomnia", "can't sleep", "nightmares", "restless"],
        severity: "moderate",
        reply: "Poor sleep deeply affects mood and performance 😴 Here's what science says works 👇",
        tips: ["Keep a consistent sleep time even on weekends", "No screens 30 minutes before bed", "Keep your room cool, dark, and quiet", "Try 4-7-8 breathing: inhale 4, hold 7, exhale 8", "Don't study in bed — associate bed with sleep only"],
        followUp: "mood",
    },
    {
        keywords: ["sad", "unhappy", "cry", "crying", "depressed", "depression", "hopeless", "empty"],
        severity: "severe",
        reply: "Thank you for trusting me with this 💙 What you're feeling matters deeply. Here are some gentle steps for right now 👇",
        tips: ["Be gentle with yourself — you don't have to feel okay all the time", "Reach out to one person you trust today", "Do one small kind thing for yourself", "Avoid isolating — even sitting in a café around people helps"],
        followUp: "mood",
    },
    {
        keywords: ["lonely", "alone", "isolated", "no friends", "nobody", "no one"],
        severity: "severe",
        reply: "Loneliness is more common than people show — and reaching out here is a real first step 💙",
        tips: ["Join one club or society this week — just attend once", "Say hi to one new person each day", "Visit the student lounge or library", "Ask a classmate to study together"],
        followUp: "anxiety",
    },
    {
        keywords: ["hurt myself", "self harm", "end it", "suicide", "kill myself", "don't want to live"],
        severity: "severe",
        reply: "I'm really glad you reached out 💙 Please don't face this alone — you deserve immediate support.",
        tips: ["Call Befrienders Malaysia right now: 03-7956 8145 (24 hours)", "Go to the counselling center — walk in, no appointment needed", "Tell someone nearby — a friend, roommate, or lecturer", "You are not a burden. Your life has value."],
        followUp: "mood",
        urgent: true,
    },
];

export default function Counselling() {
    const [messages, setMessages] = useState([
        { from: "bot", text: "Hi! I'm your NSU Smart wellness assistant 🌿 I'm here to listen and help. Whether you need quick tips or want to talk to a counsellor — I've got you. How are you feeling today?" },
    ]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [showBooking, setShowBooking] = useState(false);
    const [recommendedCounsellor, setRecommendedCounsellor] = useState(null);
    const [bookedSlot, setBookedSlot] = useState(null);
    const [confirmed, setConfirmed] = useState(false);
    const [messageCount, setMessageCount] = useState(0);
    const bottomRef = useRef(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg = { from: "user", text: input };
        setMessages((prev) => [...prev, userMsg]);
        const currentInput = input;
        setInput("");
        setLoading(true);

        await new Promise((r) => setTimeout(r, 1200));

        const lower = currentInput.toLowerCase();
        const found = severityMap.find((r) =>
            r.keywords.some((k) => lower.includes(k))
        ) || {
            severity: "moderate",
            reply: "Thank you for sharing that 💙 Here are some things that might help right now 👇",
            tips: ["Take a few slow deep breaths", "Write down what's on your mind", "Do something kind for yourself today", "Talk to someone you trust"],
            followUp: "anxiety",
        };

        setMessages((prev) => [...prev, { from: "bot", text: found.reply }]);

        await new Promise((r) => setTimeout(r, 600));
        const tipsText = found.tips.map((t, i) => `${i + 1}. ${t}`).join("\n");
        setMessages((prev) => [...prev, { from: "bot", text: tipsText }]);

        const newCount = messageCount + 1;
        setMessageCount(newCount);

        if (found.severity === "mild") {
            await new Promise((r) => setTimeout(r, 600));
            setMessages((prev) => [...prev, { from: "bot", text: "I hope these tips help! 😊 If you ever feel like you need more support, just tell me and I can connect you with a counsellor anytime." }]);
        }

        if (found.severity === "moderate" && newCount >= 2) {
            await new Promise((r) => setTimeout(r, 800));
            const counsellor = counsellorMap[found.followUp] || counsellors[0];
            setRecommendedCounsellor(counsellor);
            setMessages((prev) => [...prev, {
                from: "bot",
                text: `If these tips aren't enough, speaking with ${counsellor.name} (${counsellor.specialty}) could really help. Would you like to book a session?`,
            }]);
            setShowBooking(true);
        } else if (found.severity === "moderate") {
            await new Promise((r) => setTimeout(r, 600));
            setMessages((prev) => [...prev, { from: "bot", text: "Try these for now 🙂 If things don't improve, tell me and I'll connect you with one of our counsellors." }]);
        }

        if (found.severity === "severe") {
            await new Promise((r) => setTimeout(r, 800));
            const counsellor = counsellorMap[found.followUp] || counsellors[0];
            setRecommendedCounsellor(counsellor);
            setMessages((prev) => [...prev, {
                from: "bot",
                text: found.urgent
                    ? "⚠️ Please reach out to a counsellor right away. I'm connecting you now — you don't have to go through this alone 💙"
                    : `I'd really like you to speak with ${counsellor.name} who specialises in ${counsellor.specialty}. Booking a session is a brave step 💙`,
            }]);
            setShowBooking(true);
        }

        setLoading(false);
    };

    const handleBook = async (slot) => {
        setBookedSlot(slot);
        setConfirmed(true);
        setMessages((prev) => [...prev, {
            from: "bot",
            text: `✅ Your session with ${recommendedCounsellor.name} is booked at ${slot}. You're taking a great step for yourself 💙`,
        }]);
        setShowBooking(false);
        setTimeout(() => setConfirmed(false), 3000);

        try {
            await addDoc(collection(db, "bookings"), {
                userId: auth.currentUser?.uid,
                userEmail: auth.currentUser?.email,
                type: "Counselling",
                facility: recommendedCounsellor.name,
                slot: slot,
                date: new Date().toLocaleDateString("en-MY"),
                status: "confirmed",
                createdAt: serverTimestamp(),
            });
        } catch (err) {
            console.error("Error saving booking:", err);
        }
    };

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

                    {/* Quick feeling buttons */}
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

                {/* Booking Section */}
                {showBooking && recommendedCounsellor && (
                    <div className="bg-white rounded-2xl shadow-md p-6 border-t-4 border-purple-500">
                        <h3 className="font-bold text-[#0A1628] mb-1 flex items-center gap-2">
                            <Calendar size={16} className="text-purple-500" />
                            Book a Session with {recommendedCounsellor.name}
                        </h3>
                        <p className="text-sm text-gray-400 mb-4">{recommendedCounsellor.specialty}</p>
                        <div className="flex flex-wrap gap-2">
                            {recommendedCounsellor.slots.map((slot) => (
                                <button
                                    key={slot}
                                    onClick={() => handleBook(slot)}
                                    disabled={!!bookedSlot}
                                    className={`px-4 py-2 rounded-xl text-sm font-medium border transition ${bookedSlot === slot
                                        ? "bg-green-500 text-white border-green-500"
                                        : "bg-purple-50 text-purple-600 border-purple-200 hover:bg-purple-500 hover:text-white"
                                        }`}
                                >
                                    {bookedSlot === slot ? "✓ Booked" : slot}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {confirmed && (
                    <div className="fixed top-6 right-6 bg-green-500 text-white px-6 py-3 rounded-xl shadow-lg flex items-center gap-2 z-50">
                        <CheckCircle size={18} /> Session booked at {bookedSlot}!
                    </div>
                )}

                <p className="text-center text-xs text-gray-400 mt-6">
                    🔒 Private & confidential. Crisis support: <strong>Befrienders 03-7956 8145</strong>
                </p>
            </div>
        </div>
    );
}