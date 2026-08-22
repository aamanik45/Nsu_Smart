import { Link, useNavigate } from "react-router-dom";
import { GraduationCap, LogOut, LogIn } from "lucide-react";
import { auth } from "../firebase/config";
import { signOut, onAuthStateChanged } from "firebase/auth";
import { useState, useEffect } from "react";
import NotificationBell from "./NotificationBell";

export default function Navbar() {
    const [user, setUser] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const unsub = onAuthStateChanged(auth, (u) => setUser(u));
        return () => unsub();
    }, []);

    const handleLogout = async () => {
        await signOut(auth);
        navigate("/login");
    };

    return (
        <nav className="bg-[#0A1628] text-white px-6 py-4 flex items-center justify-between shadow-lg">
            <Link to="/" className="flex items-center gap-2">
                <GraduationCap className="text-teal-400" size={28} />
                <span className="text-xl font-bold tracking-wide">NSU Smart</span>
            </Link>

            <div className="flex gap-5 text-sm font-medium items-center">
                <Link to="/" className="hover:text-teal-400 transition">Home</Link>

                {user && (
                    <>
                        <Link to="/dashboard" className="hover:text-teal-400 transition">Dashboard</Link>
                        <Link to="/sports" className="hover:text-teal-400 transition">Sports</Link>
                        <Link to="/cafeteria" className="hover:text-teal-400 transition">Cafeteria</Link>
                        <Link to="/medical" className="hover:text-teal-400 transition">Medical</Link>
                        <Link to="/counselling" className="hover:text-teal-400 transition">Counselling</Link>
                        <Link to="/schedule" className="hover:text-teal-400 transition">My Schedule</Link>
                        <Link to="/bookings" className="hover:text-teal-400 transition">My Bookings</Link>
                        <NotificationBell />
                    </>
                )}

                {user ? (
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-1 bg-red-500 hover:bg-red-600 px-4 py-1.5 rounded-full transition text-white text-sm"
                    >
                        <LogOut size={14} /> Logout
                    </button>
                ) : (
                    <Link
                        to="/login"
                        className="flex items-center gap-1 bg-teal-500 hover:bg-teal-600 px-4 py-1.5 rounded-full transition text-white text-sm"
                    >
                        <LogIn size={14} /> Login
                    </Link>
                )}
            </div>
        </nav>
    );
}