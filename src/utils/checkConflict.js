import { db, auth } from "../firebase/config";
import { doc, getDoc } from "firebase/firestore";

// Convert "9:00 AM" to minutes since midnight
function toMinutes(timeStr) {
    const [time, period] = timeStr.split(" ");
    let [hours, minutes] = time.split(":").map(Number);
    if (period === "PM" && hours !== 12) hours += 12;
    if (period === "AM" && hours === 12) hours = 0;
    return hours * 60 + minutes;
}

// Get today's day name
function getTodayName() {
    return new Date().toLocaleDateString("en-US", { weekday: "long" });
}

export async function checkScheduleConflict(slotTime) {
    const user = auth.currentUser;
    if (!user) return null;

    try {
        const snap = await getDoc(doc(db, "schedules", user.uid));
        if (!snap.exists()) return null;

        const { courses } = snap.data();
        const today = getTodayName();
        const slotMinutes = toMinutes(slotTime);

        const conflict = courses.find((c) => {
            if (c.day !== today) return false;
            const start = toMinutes(c.startTime);
            const end = toMinutes(c.endTime);
            return slotMinutes >= start && slotMinutes < end;
        });

        return conflict || null;
    } catch {
        return null;
    }
}