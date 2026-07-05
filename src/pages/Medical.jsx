import { useState, useRef, useEffect } from "react";
import { Stethoscope, Send, Calendar, CheckCircle, Heart, AlertTriangle, ShieldCheck } from "lucide-react";
import { db, auth } from "../firebase/config";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { checkScheduleConflict } from "../utils/checkConflict";

const doctors = [
    { name: "Dr. Sarah Ahmed", specialty: "General Practitioner", slots: ["9:00 AM", "10:00 AM", "2:00 PM", "3:00 PM"] },
    { name: "Dr. Raj Kumar", specialty: "Dentist", slots: ["9:00 AM", "11:00 AM", "1:00 PM", "4:00 PM"] },
    { name: "Dr. Lim Wei", specialty: "Eye Specialist", slots: ["10:00 AM", "12:00 PM", "3:00 PM"] },
    { name: "Dr. Fatimah Zahra", specialty: "Psychologist", slots: ["9:00 AM", "11:00 AM", "2:00 PM"] },
];

const conditions = [
    {
        keywords: ["runny nose", "sneezing", "sneeze", "blocked nose"],
        severity: "mild",
        title: "Common Cold / Nasal Congestion",
        firstAid: ["Drink warm water or herbal tea with honey", "Rest well — at least 7-8 hours", "Use a nasal saline spray", "Avoid cold drinks and air-conditioning", "Take Vitamin C to boost immunity"],
        tip: "Most runny noses clear up in 3-5 days without medication.",
    },
    {
        keywords: ["headache", "head pain", "head ache", "migraine"],
        severity: "mild",
        title: "Mild Headache",
        firstAid: ["Drink a large glass of water — dehydration is the #1 cause", "Rest in a quiet dark room for 20-30 minutes", "Gently massage your temples in circles", "Apply a cold or warm compress to your forehead", "Avoid screens for at least 30 minutes"],
        tip: "If headache persists more than 2 days or is very intense, see a doctor.",
    },
    {
        keywords: ["tired", "fatigue", "exhausted", "no energy", "sleepy"],
        severity: "mild",
        title: "Fatigue / Low Energy",
        firstAid: ["Take a 20-minute power nap if possible", "Drink water — fatigue is often just dehydration", "Eat a light nutritious meal (banana, nuts, or oats)", "Step outside for 10 minutes of fresh air", "Reduce screen time before bed"],
        tip: "Consistent fatigue lasting weeks may need a blood test.",
    },
    {
        keywords: ["cut", "scratch", "wound", "bleeding", "scrape"],
        severity: "mild",
        title: "Minor Cut or Scrape",
        firstAid: ["Rinse under clean running water for 2 minutes", "Apply gentle pressure with a clean cloth", "Clean with antiseptic if available", "Cover with a clean bandage", "Change bandage daily and keep it dry"],
        tip: "If bleeding doesn't stop after 10 minutes or wound is deep, go to the medical center.",
    },
    {
        keywords: ["stomach ache", "tummy", "stomach pain", "bloated", "gas", "indigestion"],
        severity: "mild",
        title: "Mild Stomach Discomfort",
        firstAid: ["Drink warm water or ginger tea slowly", "Avoid spicy or oily food for now", "Walk gently for 10-15 minutes", "Try lying on your left side", "Avoid carbonated drinks"],
        tip: "If pain is severe or comes with vomiting or fever, please see a doctor.",
    },
    {
        keywords: ["fever", "high temperature", "temperature", "chills", "hot body"],
        severity: "moderate",
        title: "Fever",
        firstAid: ["Rest immediately and avoid physical activity", "Drink plenty of fluids — water or coconut water", "Apply a cool damp cloth to your forehead", "Wear light breathable clothing", "Take paracetamol following dosage instructions"],
        tip: "If fever exceeds 39°C or lasts more than 3 days, see a doctor.",
        doctor: doctors[0],
    },
    {
        keywords: ["vomit", "vomiting", "nausea", "throwing up", "feel sick"],
        severity: "moderate",
        title: "Nausea / Vomiting",
        firstAid: ["Sip small amounts of water every few minutes", "Avoid solid food for 1-2 hours after vomiting", "Try plain crackers once nausea settles", "Ginger tea or ginger candy can reduce nausea", "Rest and avoid strong smells"],
        tip: "If vomiting persists more than 24 hours or has blood, see a doctor immediately.",
        doctor: doctors[0],
    },
    {
        keywords: ["tooth", "teeth", "dental", "gum", "toothache", "jaw"],
        severity: "moderate",
        title: "Tooth / Dental Pain",
        firstAid: ["Rinse mouth with warm salty water", "Apply clove oil on a cotton ball to the painful area", "Take paracetamol for pain relief", "Avoid very hot cold or sweet foods", "Don't press or poke the tooth"],
        tip: "Dental pain rarely resolves on its own — booking with our dentist is recommended.",
        doctor: doctors[1],
    },
    {
        keywords: ["eye", "vision", "blur", "blurry", "sight", "eye pain", "red eye"],
        severity: "moderate",
        title: "Eye Discomfort",
        firstAid: ["Do not rub your eyes", "Rinse gently with clean water if something is in the eye", "Follow the 20-20-20 rule (every 20 min, look 20ft away for 20 sec)", "Use lubricating eye drops if eyes feel dry", "Reduce screen brightness"],
        tip: "Persistent eye pain or sudden vision changes need specialist attention.",
        doctor: doctors[2],
    },
    {
        keywords: ["chest pain", "chest", "heart", "palpitation", "can't breathe", "shortness of breath"],
        severity: "severe",
        title: "Chest Pain / Breathing Difficulty",
        firstAid: ["Sit down immediately and stay calm", "Loosen any tight clothing around your chest", "Take slow deep breaths", "Do NOT exert yourself", "Get someone to stay with you"],
        tip: "This requires immediate medical attention. Go to the Medical Center NOW.",
        doctor: doctors[0],
        emergency: true,
    },
    {
        keywords: ["dizzy", "dizziness", "faint", "fainting", "collapse"],
        severity: "severe",
        title: "Dizziness / Fainting",
        firstAid: ["Sit or lie down immediately to prevent falling", "Loosen tight clothing", "If someone fainted — lay them on back and elevate legs", "Do not leave the person alone", "Call for help immediately"],
        tip: "Fainting or severe dizziness needs immediate evaluation.",
        doctor: doctors[0],
        emergency: true,
    },
    {
        keywords: ["allergy", "allergic", "rash", "hives", "swelling", "swollen"],
        severity: "severe",
        title: "Allergic Reaction",
        firstAid: ["Remove or avoid the allergen immediately", "Do NOT scratch the affected area", "Apply a cold compress to reduce swelling", "If you have an EpiPen use it now", "Seek medical help immediately"],
        tip: "Severe allergic reactions can escalate fast. See a doctor immediately.",
        doctor: doctors[0],
        emergency: true,
    },
];

const severityConfig = {
    mild: {
        color: "border-green-500",
        bg: "bg-green-50",
        badge: "bg-green-100 text-green-700",
        label: "Mild — Self Care",
        icon: <ShieldCheck size={16} className="text-green-600" />,
    },
    moderate: {
        color: "border-amber-500",
        bg: "bg-amber-50",
        badge: "bg-amber-100 text-amber-700",
        label: "Moderate — Monitor",
        icon: <AlertTriangle size={16} className="text-amber-600" />,
    },
    severe: {
        color: "border-red-500",
        bg: "bg-red-50",
        badge: "bg-red-100 text-red-700",
        label: "Severe — See Doctor Now",
        icon: <AlertTriangle size={16} className="text-red-600" />,
    },
};

export default function Medical() {
    const [messages, setMessages] = useState([
        { from: "bot", text: "Hi! I'm your NSU Medical AI 🏥 Describe your symptoms and I'll suggest the best course of action — whether that's home remedies or connecting you with a doctor." },
    ]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [bookedSlot, setBookedSlot] = useState(null);
    const [confirmed, setConfirmed] = useState(false);
    const [showDoctor, setShowDoctor] = useState(false);
    const bottomRef = useRef(null);
    const [conflictWarning, setConflictWarning] = useState(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, result]);

    const handleCheck = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg = { from: "user", text: input };
        setMessages((prev) => [...prev, userMsg]);
        const currentInput = input;
        setInput("");
        setLoading(true);
        setResult(null);
        setBookedSlot(null);
        setShowDoctor(false);

        await new Promise((r) => setTimeout(r, 1500));

        const lower = currentInput.toLowerCase();
        const match = conditions.find((c) =>
            c.keywords.some((k) => lower.includes(k))
        );

        const found = match || {
            severity: "mild",
            title: "General Discomfort",
            firstAid: ["Rest and drink plenty of water", "Monitor your symptoms over the next few hours", "Avoid stressful activities", "Eat light easy-to-digest food", "If symptoms worsen visit the Medical Center"],
            tip: "If you feel worse or are unsure, our doctors are always here to help.",
        };

        let botMsg = "";
        if (found.severity === "mild") {
            botMsg = `Based on your symptoms, this looks like **${found.title}** — something you can manage at home! Here are my recommendations 👇`;
        } else if (found.severity === "moderate") {
            botMsg = `Your symptoms suggest **${found.title}**. Here are some tips to help right now — you can also book a doctor if needed 👇`;
        } else {
            botMsg = `⚠️ Your symptoms suggest **${found.title}** which needs medical attention. Here's what to do right now 👇`;
        }

        setMessages((prev) => [...prev, { from: "bot", text: botMsg }]);
        setResult(found);
        setLoading(false);
    };

    const handleBook = async (slot) => {
        const conflict = await checkScheduleConflict(slot);
        if (conflict) {
            setConflictWarning({ conflict, slot });
            return;
        }
        confirmBooking(slot);
    };

    const confirmBooking = async (slot) => {
        setBookedSlot(slot);
        setConfirmed(true);
        setConflictWarning(null);
        setTimeout(() => setConfirmed(false), 3000);
        try {
            await addDoc(collection(db, "bookings"), {
                userId: auth.currentUser?.uid,
                userEmail: auth.currentUser?.email,
                type: "Medical",
                facility: displayDoctor.name,
                slot,
                date: new Date().toLocaleDateString("en-MY"),
                status: "confirmed",
                createdAt: serverTimestamp(),
            });
        } catch (err) {
            console.error(err);
        }
    };

    const cfg = result ? severityConfig[result.severity] : null;
    const displayDoctor = result?.doctor || doctors[0];

    return (
        <div className="min-h-screen bg-[#F0F9FF]">
            <div className="bg-[#0A1628] text-white py-12 px-6 text-center">
                <div className="flex items-center justify-center gap-3 mb-3">
                    <Stethoscope size={36} className="text-red-400" />
                    <h1 className="text-4xl font-bold">Medical Center</h1>
                </div>
                <p className="text-blue-200 text-sm">AI-powered first aid guidance + doctor booking when needed</p>
            </div>

            <div className="max-w-2xl mx-auto px-6 py-10">

                {/* Chat Box */}
                <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden mb-6">
                    <div className="bg-red-500 px-6 py-4 flex items-center gap-3">
                        <div className="bg-white rounded-full p-1.5">
                            <Stethoscope size={18} className="text-red-500" />
                        </div>
                        <div>
                            <p className="font-semibold text-white text-sm">NSU Medical AI</p>
                            <p className="text-red-200 text-xs">Symptom checker and first aid guide</p>
                        </div>
                        <div className="ml-auto flex items-center gap-1">
                            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                            <span className="text-xs text-red-200">Online</span>
                        </div>
                    </div>

                    <div className="h-48 overflow-y-auto p-4 space-y-3 bg-gray-50">
                        {messages.map((msg, i) => (
                            <div key={i} className={`flex ${msg.from === "user" ? "justify-end" : "justify-start"}`}>
                                <div className={`max-w-xs px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${msg.from === "user"
                                    ? "bg-red-500 text-white rounded-tr-none"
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
                                        <div className="w-2 h-2 bg-red-400 rounded-full animate-bounce"></div>
                                        <div className="w-2 h-2 bg-red-400 rounded-full animate-bounce delay-100"></div>
                                        <div className="w-2 h-2 bg-red-400 rounded-full animate-bounce delay-200"></div>
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={bottomRef} />
                    </div>

                    <form onSubmit={handleCheck} className="flex gap-2 p-4 border-t border-gray-100 bg-white">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder='e.g. "I have a headache" or "I feel feverish"'
                            className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-400"
                            disabled={loading}
                        />
                        <button
                            type="submit"
                            disabled={loading || !input.trim()}
                            className="bg-red-500 hover:bg-red-600 text-white p-2.5 rounded-xl transition disabled:opacity-50"
                        >
                            <Send size={18} />
                        </button>
                    </form>

                    {/* Quick symptoms */}
                    <div className="px-4 pb-4 flex flex-wrap gap-2">
                        {["Headache", "Runny nose", "Fever", "Tired", "Stomach ache", "Tooth pain", "Eye pain", "Chest pain"].map((s) => (
                            <button
                                key={s}
                                onClick={() => setInput(s)}
                                className="text-xs bg-red-50 text-red-500 border border-red-200 px-3 py-1.5 rounded-full hover:bg-red-500 hover:text-white transition"
                            >
                                {s}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Result Card */}
                {result && !loading && (
                    <div className={`bg-white rounded-2xl shadow-md border-t-4 ${cfg.color} overflow-hidden`}>

                        {/* Title + Badge */}
                        <div className="px-6 pt-5 pb-3 flex items-center justify-between">
                            <h3 className="font-bold text-[#0A1628] text-lg">{result.title}</h3>
                            <span className={`text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1 ${cfg.badge}`}>
                                {cfg.icon} {cfg.label}
                            </span>
                        </div>

                        {/* First Aid Tips */}
                        <div className={`mx-6 mb-4 rounded-xl p-4 ${cfg.bg}`}>
                            <p className="text-sm font-semibold text-gray-600 mb-3 flex items-center gap-2">
                                <Heart size={14} /> First Aid Recommendations
                            </p>
                            <ul className="space-y-2">
                                {result.firstAid.map((tip, i) => (
                                    <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                                        <span className="text-green-500 font-bold mt-0.5">✓</span>
                                        {tip}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Tip */}
                        <div className="mx-6 mb-4 bg-gray-50 rounded-xl px-4 py-3 text-xs text-gray-500 italic">
                            💡 {result.tip}
                        </div>

                        {/* Emergency Banner */}
                        {result.emergency && (
                            <div className="mx-6 mb-4 bg-red-50 border border-red-200 rounded-xl p-3">
                                <p className="text-red-600 font-semibold text-sm text-center">
                                    ⚠️ Please visit the Medical Center immediately!
                                </p>
                            </div>
                        )}

                        {/* Book Doctor — always available */}
                        <div className="mx-6 mb-6">
                            {!showDoctor && !result.emergency && (
                                <button
                                    onClick={() => setShowDoctor(true)}
                                    className="w-full border-2 border-dashed border-gray-200 text-gray-400 hover:border-red-400 hover:text-red-500 rounded-xl py-3 text-sm font-medium transition"
                                >
                                    Still not feeling better? Book a doctor appointment →
                                </button>
                            )}

                            {(showDoctor || result.emergency) && (
                                <div className="bg-gray-50 rounded-xl p-4">
                                    <div className="flex items-center gap-3 mb-3">
                                        <div className="bg-red-100 rounded-full p-2">
                                            <Stethoscope size={18} className="text-red-500" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-sm text-[#0A1628]">{displayDoctor.name}</p>
                                            <p className="text-xs text-gray-400">{displayDoctor.specialty}</p>
                                        </div>
                                    </div>
                                    <p className="text-xs text-gray-500 mb-2 flex items-center gap-1">
                                        <Calendar size={12} /> Available slots today:
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                        {displayDoctor.slots.map((slot) => (
                                            <button
                                                key={slot}
                                                onClick={() => handleBook(slot)}
                                                disabled={!!bookedSlot}
                                                className={`px-4 py-2 rounded-xl text-sm font-medium border transition ${bookedSlot === slot
                                                    ? "bg-green-500 text-white border-green-500"
                                                    : "bg-white text-red-500 border-red-200 hover:bg-red-500 hover:text-white"
                                                    }`}
                                            >
                                                {bookedSlot === slot ? "✓ Booked" : slot}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Confirmation Toast */}
                {confirmed && (
                    <div className="fixed top-6 right-6 bg-green-500 text-white px-6 py-3 rounded-xl shadow-lg flex items-center gap-2 z-50">
                        <CheckCircle size={18} /> Appointment booked at {bookedSlot}!
                    </div>
                )}
                {conflictWarning && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
                        <div className="bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full">
                            <div className="text-center mb-4">
                                <div className="w-14 h-14 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                    <span className="text-2xl">⚠️</span>
                                </div>
                                <h3 className="text-lg font-bold text-[#0A1628] mb-1">Class Conflict!</h3>
                                <p className="text-gray-400 text-sm">
                                    You have <span className="font-semibold text-amber-600">{conflictWarning.conflict.name}</span> at this time.
                                </p>
                                <p className="text-gray-300 text-xs mt-1">
                                    {conflictWarning.conflict.startTime} – {conflictWarning.conflict.endTime}
                                    {conflictWarning.conflict.room && ` | ${conflictWarning.conflict.room}`}
                                </p>
                            </div>
                            <p className="text-center text-sm text-gray-400 mb-5">Do you still want to book this appointment at <span className="font-semibold text-[#0A1628]">{conflictWarning.slot}</span>?</p>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setConflictWarning(null)}
                                    className="flex-1 border border-gray-200 text-gray-500 font-semibold py-2.5 rounded-xl hover:bg-gray-50 transition text-sm"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => confirmBooking(conflictWarning.slot)}
                                    className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-semibold py-2.5 rounded-xl transition text-sm"
                                >
                                    Book Anyway
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                <p className="text-center text-xs text-gray-400 mt-6">
                    ⚠️ This AI is for guidance only. Always consult a real doctor for serious concerns.
                </p>
            </div>
        </div>
    );
}