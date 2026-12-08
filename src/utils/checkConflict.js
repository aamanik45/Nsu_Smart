
import { db, auth } from "../firebase/config";
import { doc, getDoc } from "firebase/firestore";

// Convert "9:00 AM" to minutes since midnight
function toMinutes(timeStr) {
    const [time, period] = timeStr.trim().split(" ");
    let [hours, minutes] = time.split(":").map(Number);

    if (period === "PM" && hours !== 12) hours += 12;
    if (period === "AM" && hours === 12) hours = 0;

    return hours * 60 + minutes;
}

// Get weekday from selected date (YYYY-MM-DD)
function getDayName(dateStr) {
    const date = new Date(`${dateStr}T12:00:00`);

    if (Number.isNaN(date.getTime())) return null;

    return date.toLocaleDateString("en-US", {
        weekday: "long"
    });
}

export async function checkScheduleConflict(bookingDate, slotTime) {
    const user = auth.currentUser;
    if (!user || !bookingDate || !slotTime) return null;

    try {
        const snap = await getDoc(doc(db, "schedules", user.uid));

        if (!snap.exists()) return null;

        const courses = snap.data().courses || [];
        const selectedDay = getDayName(bookingDate);

        if (!selectedDay) return null;

        const slotMinutes = toMinutes(slotTime);

        return courses.find((course) => {
            if (course.day !== selectedDay) return false;

            const start = toMinutes(course.startTime);
            const end = toMinutes(course.endTime);

            return slotMinutes >= start && slotMinutes < end;
        }) || null;

    } catch (error) {
        console.error("Schedule conflict check failed:", error);
        return null;
    }
}
