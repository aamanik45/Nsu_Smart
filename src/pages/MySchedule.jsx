
import { useState, useEffect } from "react";
import { db, auth } from "../firebase/config";
import { doc, setDoc, getDoc } from "firebase/firestore";
import {
    BookOpen,
    Plus,
    Trash2,
    Save,
    CheckCircle,
    Clock
} from "lucide-react";

const DAYS = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday"
];

const TIMES = [
    "8:00 AM", "8:30 AM", "9:00 AM", "9:30 AM",
    "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM",
    "12:00 PM", "12:30 PM", "1:00 PM", "1:30 PM",
    "2:00 PM", "2:30 PM", "3:00 PM", "3:30 PM",
    "4:00 PM", "4:30 PM", "5:00 PM", "5:30 PM",
    "6:00 PM"
];

const empty = () => ({
    name: "",
    day: "Monday",
    startTime: "8:00 AM",
    endTime: "9:00 AM",
    room: ""
});

export default function MySchedule() {
    const [courses, setCourses] = useState([]);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [loading, setLoading] = useState(true);

    // Load schedule
    useEffect(() => {
        const load = async () => {
            const user = auth.currentUser;

            if (!user) {
                setLoading(false);
                return;
            }

            try {
                const ref = doc(db, "schedules", user.uid);
                const snap = await getDoc(ref);

                if (snap.exists()) {
                    setCourses(snap.data().courses || []);
                }
            } catch (err) {
                console.error("Error loading schedule:", err);
            } finally {
                setLoading(false);
            }
        };

        load();
    }, []);

    // Add course
    const addCourse = () => {
        setCourses([...courses, empty()]);
    };

    // Remove course
    const removeCourse = (i) => {
        setCourses(courses.filter((_, idx) => idx !== i));
    };

    // Update course
    const updateCourse = (i, field, value) => {
        const updated = [...courses];

        updated[i] = {
            ...updated[i],
            [field]: value
        };

        setCourses(updated);
    };

    // Save schedule
    const handleSave = async () => {
        const user = auth.currentUser;

        if (!user) {
            console.error("User not logged in");
            return;
        }

        setSaving(true);

        try {
            await setDoc(
                doc(db, "schedules", user.uid),
                { courses }
            );

            setSaved(true);
            setTimeout(() => setSaved(false), 3000);

        } catch (err) {
            console.error("Error saving schedule:", err);
        } finally {
            setSaving(false);
        }
    };

    // Day colors
    const dayColors = {
        Sunday: "bg-orange-50 border-orange-200",
        Monday: "bg-blue-50 border-blue-200",
        Tuesday: "bg-teal-50 border-teal-200",
        Wednesday: "bg-purple-50 border-purple-200",
        Thursday: "bg-amber-50 border-amber-200",
        Friday: "bg-red-50 border-red-200",
        Saturday: "bg-green-50 border-green-200"
    };

    // Day badges
    const dayBadge = {
        Sunday: "bg-orange-100 text-orange-600",
        Monday: "bg-blue-100 text-blue-600",
        Tuesday: "bg-teal-100 text-teal-600",
        Wednesday: "bg-purple-100 text-purple-600",
        Thursday: "bg-amber-100 text-amber-600",
        Friday: "bg-red-100 text-red-600",
        Saturday: "bg-green-100 text-green-600"
    };

    return (
        <div className="min-h-screen bg-gray-50">

            {/* Header */}
            <div className="bg-[#0A1628] text-white py-12 px-6 text-center">
                <div className="flex items-center justify-center gap-3 mb-3">
                    <BookOpen size={36} className="text-teal-400" />
                    <h1 className="text-4xl font-bold">
                        My Class Schedule
                    </h1>
                </div>

                <p className="text-blue-200 text-sm">
                    Add your courses so we can warn you about booking conflicts
                </p>
            </div>

            <div className="max-w-3xl mx-auto px-6 py-10">

                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className="text-lg font-bold text-[#0A1628]">
                            Your Courses
                        </h2>

                        <p className="text-sm text-gray-400">
                            {courses.length} course{courses.length !== 1 ? "s" : ""} added
                        </p>
                    </div>

                    <div className="flex gap-3">
                        <button
                            onClick={addCourse}
                            className="flex items-center gap-2 bg-[#0A1628] text-white text-sm font-semibold px-4 py-2.5 rounded-xl hover:bg-[#132042] transition"
                        >
                            <Plus size={16} />
                            Add Course
                        </button>

                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="flex items-center gap-2 bg-teal-500 hover:bg-teal-600 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition disabled:opacity-50"
                        >
                            {saved ? <CheckCircle size={16} /> : <Save size={16} />}

                            {saving
                                ? "Saving..."
                                : saved
                                    ? "Saved!"
                                    : "Save Schedule"}
                        </button>
                    </div>
                </div>

                {/* Loading */}
                {loading && (
                    <div className="text-center py-16 text-gray-300">
                        Loading your schedule...
                    </div>
                )}

                {/* Empty */}
                {!loading && courses.length === 0 && (
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center">
                        <BookOpen size={48} className="text-gray-200 mx-auto mb-4" />

                        <p className="text-gray-400 font-medium">
                            No courses added yet
                        </p>

                        <p className="text-gray-300 text-sm mt-1 mb-6">
                            Add your class schedule to get booking conflict warnings
                        </p>

                        <button
                            onClick={addCourse}
                            className="bg-teal-500 hover:bg-teal-600 text-white text-sm font-semibold px-6 py-2.5 rounded-xl transition"
                        >
                            + Add Your First Course
                        </button>
                    </div>
                )}

                {/* Course Cards */}
                <div className="space-y-4">
                    {courses.map((c, i) => (
                        <div
                            key={i}
                            className={`bg-white rounded-2xl border shadow-sm p-5 ${dayColors[c.day] || "border-gray-100"
                                }`}
                        >
                            <div className="flex items-center justify-between mb-4">
                                <span
                                    className={`text-xs font-semibold px-3 py-1 rounded-full ${dayBadge[c.day] || "bg-gray-100 text-gray-600"
                                        }`}
                                >
                                    {c.day}
                                </span>

                                <button
                                    onClick={() => removeCourse(i)}
                                    className="text-gray-300 hover:text-red-400 transition"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                                {/* Course Name */}
                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-medium text-gray-500 mb-1">
                                        Course Name
                                    </label>

                                    <input
                                        type="text"
                                        value={c.name}
                                        onChange={(e) =>
                                            updateCourse(i, "name", e.target.value)
                                        }
                                        placeholder="e.g. CSE 327 - Software Engineering"
                                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
                                    />
                                </div>

                                {/* Day */}
                                <div>
                                    <label className="block text-xs font-medium text-gray-500 mb-1">
                                        Day
                                    </label>

                                    <select
                                        value={c.day}
                                        onChange={(e) =>
                                            updateCourse(i, "day", e.target.value)
                                        }
                                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 bg-white"
                                    >
                                        {DAYS.map((d) => (
                                            <option key={d} value={d}>
                                                {d}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Room */}
                                <div>
                                    <label className="block text-xs font-medium text-gray-500 mb-1">
                                        Room (optional)
                                    </label>

                                    <input
                                        type="text"
                                        value={c.room}
                                        onChange={(e) =>
                                            updateCourse(i, "room", e.target.value)
                                        }
                                        placeholder="e.g. SAC 502"
                                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
                                    />
                                </div>

                                {/* Start Time */}
                                <div>
                                    <label className="block text-xs font-medium text-gray-500 mb-1">
                                        Start Time
                                    </label>

                                    <select
                                        value={c.startTime}
                                        onChange={(e) =>
                                            updateCourse(i, "startTime", e.target.value)
                                        }
                                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 bg-white"
                                    >
                                        {TIMES.map((t) => (
                                            <option key={t} value={t}>
                                                {t}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* End Time */}
                                <div>
                                    <label className="block text-xs font-medium text-gray-500 mb-1">
                                        End Time
                                    </label>

                                    <select
                                        value={c.endTime}
                                        onChange={(e) =>
                                            updateCourse(i, "endTime", e.target.value)
                                        }
                                        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 bg-white"
                                    >
                                        {TIMES.map((t) => (
                                            <option key={t} value={t}>
                                                {t}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Preview */}
                            {c.name && (
                                <div className="mt-3 flex items-center gap-2 text-xs text-gray-400">
                                    <Clock size={12} />

                                    <span>
                                        {c.name} — {c.day}, {c.startTime} to {c.endTime}
                                        {c.room && ` | Room: ${c.room}`}
                                    </span>
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                {/* Save Button Bottom */}
                {courses.length > 0 && (
                    <div className="mt-6 flex justify-end">
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="flex items-center gap-2 bg-teal-500 hover:bg-teal-600 text-white font-semibold px-6 py-3 rounded-xl transition disabled:opacity-50"
                        >
                            {saved ? <CheckCircle size={16} /> : <Save size={16} />}

                            {saving
                                ? "Saving..."
                                : saved
                                    ? "Schedule Saved!"
                                    : "Save Schedule"}
                        </button>
                    </div>
                )}

            </div>
        </div>
    );
}
