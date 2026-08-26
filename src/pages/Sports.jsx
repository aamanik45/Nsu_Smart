import { useState, useEffect } from "react";
import { Dumbbell, Clock, Calendar, Hourglass, Ban, Check } from "lucide-react";
import { db, auth } from "../firebase/config";
import {
    collection, addDoc, serverTimestamp,
    query, where, onSnapshot,
} from "firebase/firestore";
import { checkScheduleConflict } from "../utils/checkConflict";

const today = new Date().toLocaleDateString("en-MY", {
    weekday: "long", year: "numeric", month: "long", day: "numeric"
});
const todayKey = new Date().toLocaleDateString("en-MY");

export default function Sports() {
    const [courts, setCourts] = useState([]);
    const [loadingCourts, setLoadingCourts] = useState(true);
    const [slotState, setSlotState] = useState({});
    const [aiSuggestion, setAiSuggestion] = useState("");
    const [suggestedFacility, setSuggestedFacility] = useState(null);
    const [suggestedSlot, setSuggestedSlot] = useState(null);
    const [loadingAI, setLoadingAI] = useState(false);
    const [aiError, setAiError] = useState("");
    const [conflictWarning, setConflictWarning] = useState(null);
    const [toast, setToast] = useState(null);

    // Live, admin-managed courts — only "active" facilities show up, so
    // one under maintenance disappears from booking without a code change.
    useEffect(() => {
        const q = query(
            collection(db, "facilities"),
            where("type", "==", "Sports"),
            where("status", "==", "active")
        );
        const unsub = onSnapshot(q, (snapshot) => {
            setCourts(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
            setLoadingCourts(false);
        });
        return () => unsub();
    }, []);

    // Live listener — any pending/confirmed Sports booking today locks
    // that slot for every student, updating in real time.
    useEffect(() => {
        const q = query(
            collection(db, "bookings"),
            where("type", "==", "Sports"),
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

    const handleBook = async (courtName, slot) => {
        const conflict = await checkScheduleConflict(slot);
        if (conflict) {
            setConflictWarning({ conflict, courtName, slot });
            return;
        }
        confirmBooking(courtName, slot);
    };

    const confirmBooking = async (courtName, slot) => {
        setConflictWarning(null);
        try {
            await addDoc(collection(db, "bookings"), {
                userId: auth.currentUser?.uid,
                userEmail: auth.currentUser?.email,
                type: "Sports",
                facility: courtName,
                slot,
                date: todayKey,
                status: "pending",
                createdAt: serverTimestamp(),
            });
            setToast(`Request sent for ${courtName} at ${slot} — waiting for admin approval`);
            setTimeout(() => setToast(null), 3500);
        } catch (err) {
            console.error(err);
        }
    };

    const myUid = auth.currentUser?.uid;

    const handleAISuggest = async () => {
        if (courts.length === 0) return;
        setLoadingAI(true);
        setAiSuggestion("");
        setAiError("");
        setSuggestedFacility(null);
        setSuggestedSlot(null);

        try {
            const user = auth.currentUser;
            if (!user) {
                setAiError("Please sign in again.");
                setLoadingAI(false);
                return;
            }
            const idToken = await user.getIdToken();

            const response = await fetch("/api/suggestSportsSlot", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${idToken}`,
                },
                body: JSON.stringify({
                    courts: courts.map((c) => ({ name: c.name, slots: c.slots })),
                }),
            });

            if (!response.ok) throw new Error(`Server returned ${response.status}`);

            const data = await response.json();
            setSuggestedFacility(data.facility);
            setSuggestedSlot(data.slot);
            setAiSuggestion(`${data.facility} at ${data.slot} — ${data.reason}`);
        } catch (err) {
            console.error(err);
            setAiError("Couldn't get a suggestion right now.");
        } finally {
            setLoadingAI(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#F0F9FF]">
            {/* Header */}
            <div className="bg-[#0A1628] text-white py-12 px-6 text-center">
                <div className="flex items-center justify-center gap-3 mb-3">
                    <Dumbbell size={36} className="text-blue-400" />
                    <h1 className="text-4xl font-bold">Sports Center</h1>
                </div>
                <p className="text-blue-200 text-sm flex items-center justify-center gap-2">
                    <Calendar size={14} /> {today}
                </p>
            </div>

            <div className="max-w-4xl mx-auto px-6 py-10">

                {/* AI Suggest */}
                <div className="bg-white rounded-2xl shadow-md p-6 mb-8 border-t-4 border-blue-500">
                    <h2 className="text-lg font-bold text-[#0A1628] mb-2">🤖 AI Slot Suggestion</h2>
                    <p className="text-gray-400 text-sm mb-4">Not sure when to book? Let AI suggest the best available slot!</p>
                    <button
                        onClick={handleAISuggest}
                        disabled={loadingAI || courts.length === 0}
                        className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2.5 rounded-xl font-semibold text-sm transition disabled:opacity-50"
                    >
                        {loadingAI ? "Finding best slot..." : "✨ Suggest Best Slot"}
                    </button>
                    {aiSuggestion && (
                        <div className="mt-4 bg-blue-50 border border-blue-200 text-blue-700 rounded-xl px-5 py-3 text-sm font-medium">
                            {aiSuggestion}
                        </div>
                    )}
                    {aiError && (
                        <div className="mt-4 bg-red-50 border border-red-200 text-red-600 rounded-xl px-5 py-3 text-sm font-medium">
                            {aiError}
                        </div>
                    )}
                </div>

                {/* Request-sent toast */}
                {toast && (
                    <div className="fixed top-6 right-6 bg-amber-500 text-white px-6 py-3 rounded-xl shadow-lg flex items-center gap-2 z-50">
                        <Hourglass size={18} /> {toast}
                    </div>
                )}

                {/* Courts */}
                {loadingCourts && (
                    <div className="text-center py-16 text-gray-300 text-sm">Loading courts...</div>
                )}

                {!loadingCourts && courts.length === 0 && (
                    <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                        <p className="text-gray-400 font-medium">No sports facilities are available for booking right now.</p>
                        <p className="text-gray-300 text-sm mt-1">Check back soon!</p>
                    </div>
                )}

                <div className="space-y-6">
                    {courts.map((court) => (
                        <div key={court.id} className="bg-white rounded-2xl shadow-md p-6">
                            <div className="flex items-center gap-2 mb-4">
                                <Dumbbell size={20} className="text-blue-500" />
                                <h3 className="text-lg font-bold text-[#0A1628]">{court.name}</h3>
                            </div>
                            <div className="flex flex-wrap gap-3">
                                {(court.slots || []).map((slot) => {
                                    const key = `${court.name}-${slot}`;
                                    const state = slotState[key];
                                    const isMine = state && state.userId === myUid;
                                    const isPendingMine = isMine && state.status === "pending";
                                    const isConfirmedMine = isMine && state.status === "confirmed";
                                    const isTakenByOther = state && !isMine;
                                    const isSuggested = suggestedFacility === court.name && suggestedSlot === slot && !state;
                                    const locked = !!state;

                                    let classes = "flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition border ";
                                    let icon = <Clock size={14} />;
                                    let label = slot;

                                    if (isConfirmedMine) {
                                        classes += "bg-green-500 text-white border-green-500";
                                        icon = <Check size={14} />;
                                        label = `${slot} ✓`;
                                    } else if (isPendingMine) {
                                        classes += "bg-amber-50 text-amber-600 border-amber-300";
                                        icon = <Hourglass size={14} />;
                                        label = `${slot} · Pending`;
                                    } else if (isTakenByOther) {
                                        classes += "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed";
                                        icon = <Ban size={14} />;
                                    } else if (isSuggested) {
                                        classes += "bg-blue-500 text-white border-blue-500";
                                    } else {
                                        classes += "bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-500 hover:text-white hover:border-blue-500";
                                    }

                                    return (
                                        <button
                                            key={slot}
                                            onClick={() => !locked && handleBook(court.name, slot)}
                                            disabled={locked}
                                            className={classes}
                                        >
                                            {icon}
                                            {label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Conflict Warning Modal */}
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
                        <p className="text-center text-sm text-gray-400 mb-5">
                            Do you still want to book <span className="font-semibold text-[#0A1628]">{conflictWarning.courtName}</span> at <span className="font-semibold text-[#0A1628]">{conflictWarning.slot}</span>?
                        </p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setConflictWarning(null)}
                                className="flex-1 border border-gray-200 text-gray-500 font-semibold py-2.5 rounded-xl hover:bg-gray-50 transition text-sm"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => confirmBooking(conflictWarning.courtName, conflictWarning.slot)}
                                className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-semibold py-2.5 rounded-xl transition text-sm"
                            >
                                Book Anyway
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}