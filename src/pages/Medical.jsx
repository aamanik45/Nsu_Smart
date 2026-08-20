import { useState, useRef, useEffect } from "react";
import { Stethoscope, Send, Calendar, CheckCircle, AlertTriangle } from "lucide-react";
import { db, auth } from "../firebase/config";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { checkScheduleConflict } from "../utils/checkConflict";

const doctors = [
    { name: "Dr. Sarah Ahmed", specialty: "General Practitioner", slots: ["9:00 AM", "10:00 AM", "2:00 PM", "3:00 PM"] },
    { name: "Dr. Raj Kumar", specialty: "Dentist", slots: ["9:00 AM", "11:00 AM", "1:00 PM", "4:00 PM"] },
    { name: "Dr. Lim Wei", specialty: "Eye Specialist", slots: ["10:00 AM", "12:00 PM", "3:00 PM"] },
    { name: "Dr. Fatimah Zahra", specialty: "Psychologist", slots: ["9:00 AM", "11:00 AM", "2:00 PM"] },
];

export default function Medical() {
    const [messages, setMessages] = useState([
        { from: "bot", text: "Hi! I'm your NSU Medical AI 🏥 Describe your symptoms and I'll give you some general guidance — and help you book a doctor if you'd like." },
    ]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [emergency, setEmergency] = useState(false);
    const [bookedSlot, setBookedSlot] = useState(null);
    const [confirmed, setConfirmed] = useState(false);
    const [showDoctor, setShowDoctor] = useState(false);
    const [selectedDoctor, setSelectedDoctor] = useState(doctors[0]);
    const [conflictWarning, setConflictWarning] = useState(null);
    const bottomRef = useRef(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const handleCheck = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        setMessages((prev) => [...prev, { from: "user", text: input }]);
        const currentInput = input;
        setInput("");
        setLoading(true);
        setEmergency(false);

        try {
            const user = auth.currentUser;
            if (!user) {
                setMessages((prev) => [...prev, { from: "bot", text: "Please sign in again." }]);
                setLoading(false);
                return;
            }
            const idToken = await user.getIdToken();

            const response = await fetch("/api/firstAid", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${idToken}`,
                },
                body: JSON.stringify({ symptoms: currentInput }),
            });

            if (!response.ok) throw new Error(`Server returned ${response.status}`);

            const data = await response.json();
            setMessages((prev) => [...prev, { from: "bot", text: data.message }]);
            if (data.emergency) {
                setEmergency(true);
                setShowDoctor(true);
            }
        } catch (err) {
            console.error(err);
            setMessages((prev) => [...prev, { from: "bot", text: "Sorry, I couldn't process that right now. Please try again, or book a doctor directly below." }]);
        } finally {
            setLoading(false);
        }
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
                facility: selectedDoctor.name,
                slot,
                date: new Date().toLocaleDateString("en-MY"),
                status: "confirmed",
                createdAt: serverTimestamp(),
            });
        } catch (err) {
            console.error(err);
        }
    };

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

                {/* Emergency Banner */}
                {emergency && (
                    <div className="bg-red-50 border-2 border-red-300 rounded-2xl p-4 mb-6 flex items-start gap-3">
                        <AlertTriangle size={22} className="text-red-500 shrink-0 mt-0.5" />
                        <p className="text-red-700 font-semibold text-sm">
                            This may be a medical emergency. Please don't wait — call emergency services or go to the nearest hospital right away, in addition to anything below.
                        </p>
                    </div>
                )}

                {/* Book Doctor */}
                {messages.length > 1 && (
                    <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-5">
                        {!showDoctor ? (
                            <button
                                onClick={() => setShowDoctor(true)}
                                className="w-full border-2 border-dashed border-gray-200 text-gray-400 hover:border-red-400 hover:text-red-500 rounded-xl py-3 text-sm font-medium transition"
                            >
                                Still not feeling better? Book a doctor appointment →
                            </button>
                        ) : (
                            <div>
                                <p className="text-xs text-gray-500 mb-3 font-medium">Choose a doctor:</p>
                                <div className="flex flex-wrap gap-2 mb-4">
                                    {doctors.map((doc) => (
                                        <button
                                            key={doc.name}
                                            onClick={() => setSelectedDoctor(doc)}
                                            className={`text-xs px-3 py-2 rounded-xl border transition text-left ${selectedDoctor.name === doc.name
                                                ? "bg-red-500 text-white border-red-500"
                                                : "bg-gray-50 text-gray-600 border-gray-200 hover:border-red-300"
                                                }`}
                                        >
                                            <div className="font-semibold">{doc.name}</div>
                                            <div className="opacity-80">{doc.specialty}</div>
                                        </button>
                                    ))}
                                </div>
                                <p className="text-xs text-gray-500 mb-2 flex items-center gap-1">
                                    <Calendar size={12} /> Available slots today:
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {selectedDoctor.slots.map((slot) => (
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
                    ⚠️ This AI is for general guidance only, not a diagnosis. Always consult a real doctor for serious or persistent concerns.
                </p>
            </div>
        </div>
    );
}