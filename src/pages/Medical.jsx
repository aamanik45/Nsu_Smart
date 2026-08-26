import { useState, useRef, useEffect } from "react";
import { Stethoscope, Send, Calendar, AlertTriangle, Hourglass } from "lucide-react";
import { db, auth } from "../firebase/config";
import {
    collection, addDoc, serverTimestamp,
    query, where, onSnapshot,
} from "firebase/firestore";

const todayKey = new Date().toLocaleDateString("en-MY");

export default function Medical() {
    const [messages, setMessages] = useState([
        { from: "bot", text: "Hi! I'm your NSU Medical AI 🏥 Describe your symptoms and I'll give you some general guidance — and help you book a doctor if you'd like." },
    ]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [emergency, setEmergency] = useState(false);
    const [showDoctor, setShowDoctor] = useState(false);

    // Live, admin-managed doctors — mirrors Sports' facilities query
    const [doctors, setDoctors] = useState([]);
    const [loadingDoctors, setLoadingDoctors] = useState(true);
    const [selectedDoctor, setSelectedDoctor] = useState(null);

    const [slotState, setSlotState] = useState({});
    const [toast, setToast] = useState(null);
    const bottomRef = useRef(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, loading]);

    // Live, admin-managed doctors — only "active" ones show up, so one
    // removed/edited in admin disappears from booking without a redeploy.
    useEffect(() => {
        const q = query(
            collection(db, "facilities"),
            where("type", "==", "Medical"),
            where("status", "==", "active")
        );
        const unsub = onSnapshot(q, (snapshot) => {
            const docs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
            setDoctors(docs);
            setLoadingDoctors(false);

            // Keep selection valid: pick a default once loaded, and fall
            // back safely if the currently selected doctor was removed.
            setSelectedDoctor((prev) => {
                if (!prev) return docs[0] || null;
                const stillExists = docs.some((d) => d.name === prev.name);
                return stillExists ? prev : (docs[0] || null);
            });
        });
        return () => unsub();
    }, []);

    // Live listener across all doctors — a slot locks for everyone the
    // instant one student requests it.
    useEffect(() => {
        const q = query(
            collection(db, "bookings"),
            where("type", "==", "Medical"),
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

    const handleBook = async (doctorName, slot) => {
        try {
            await addDoc(collection(db, "bookings"), {
                userId: auth.currentUser?.uid,
                userEmail: auth.currentUser?.email,
                type: "Medical",
                facility: doctorName,
                slot,
                date: todayKey,
                status: "pending",
                createdAt: serverTimestamp(),
            });
            setToast(`Request sent to ${doctorName} at ${slot} — waiting for admin approval`);
            setTimeout(() => setToast(null), 3500);
        } catch (err) {
            console.error(err);
        }
    };

    const myUid = auth.currentUser?.uid;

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

                {/* Book Doctor — live data + live locked slots */}
                {messages.length > 1 && (
                    <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-5">
                        {loadingDoctors && (
                            <div className="text-center py-6 text-gray-300 text-sm">Loading doctors...</div>
                        )}

                        {!loadingDoctors && doctors.length === 0 && (
                            <p className="text-center text-gray-400 text-sm py-4">
                                No doctors are available for booking right now.
                            </p>
                        )}

                        {!loadingDoctors && doctors.length > 0 && !showDoctor && (
                            <button
                                onClick={() => setShowDoctor(true)}
                                className="w-full border-2 border-dashed border-gray-200 text-gray-400 hover:border-red-400 hover:text-red-500 rounded-xl py-3 text-sm font-medium transition"
                            >
                                Still not feeling better? Book a doctor appointment →
                            </button>
                        )}

                        {!loadingDoctors && doctors.length > 0 && showDoctor && selectedDoctor && (
                            <div>
                                <p className="text-xs text-gray-500 mb-3 font-medium">Choose a doctor:</p>
                                <div className="flex flex-wrap gap-2 mb-4">
                                    {doctors.map((doc) => (
                                        <button
                                            key={doc.id}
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
                                    {(selectedDoctor.slots || []).map((slot) => {
                                        const key = `${selectedDoctor.name}-${slot}`;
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
                                            classes += "bg-white text-red-500 border-red-200 hover:bg-red-500 hover:text-white";
                                        }

                                        return (
                                            <button
                                                key={slot}
                                                onClick={() => !locked && handleBook(selectedDoctor.name, slot)}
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

                {/* Request-sent toast */}
                {toast && (
                    <div className="fixed top-6 right-6 bg-amber-500 text-white px-6 py-3 rounded-xl shadow-lg flex items-center gap-2 z-50">
                        <Hourglass size={18} /> {toast}
                    </div>
                )}

                <p className="text-center text-xs text-gray-400 mt-6">
                    ⚠️ This AI is for general guidance only, not a diagnosis. Always consult a real doctor for serious or persistent concerns.
                </p>
            </div>
        </div>
    );
}