import { useState } from "react";
import { auth } from "../firebase/config";
import { signInWithEmailAndPassword } from "firebase/auth";
import { Link, useNavigate } from "react-router-dom";
import { GraduationCap } from "lucide-react";

export default function Login() {
    const [form, setForm] = useState({ email: "", password: "" });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
        if (!form.email.endsWith("@northsouth.edu")) {
            return setError("Please use your NSU email address ending with @northsouth.edu");
        }
        try {
            setLoading(true);
            await signInWithEmailAndPassword(auth, form.email, form.password);
            navigate("/dashboard");
        } catch (err) {
            if (err.code === "auth/invalid-credential") {
                setError("Invalid email or password.");
            } else {
                setError(err.message);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#F0F9FF] flex items-center justify-center px-4">
            <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-md">

                <div className="flex items-center justify-center gap-2 mb-6">
                    <GraduationCap className="text-teal-500" size={32} />
                    <h1 className="text-2xl font-bold text-[#0A1628]">NSU Smart</h1>
                </div>
                <h2 className="text-xl font-semibold text-center text-[#0A1628] mb-1">Welcome Back</h2>
                <p className="text-center text-gray-400 text-sm mb-6">Login with your university email</p>

                {error && (
                    <div className="bg-red-50 border border-red-300 text-red-600 text-sm rounded-lg px-4 py-3 mb-4">
                        {error}
                    </div>
                )}

                <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">University Email</label>
                        <input
                            type="email"
                            name="email"
                            placeholder="yourname@northsouth.edu"
                            value={form.email}
                            onChange={handleChange}
                            className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">Password</label>
                        <input
                            type="password"
                            name="password"
                            placeholder="Your password"
                            value={form.password}
                            onChange={handleChange}
                            className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-teal-500 hover:bg-teal-600 text-white font-semibold py-2.5 rounded-lg transition disabled:opacity-50"
                    >
                        {loading ? "Logging in..." : "Login"}
                    </button>
                </form>
                <div className="text-right mb-4">
                    <Link
                        to="/forgot-password"
                        className="text-sm text-teal-500 hover:underline"
                    >
                        Forgot password?
                    </Link>
                </div>
                <p className="text-center text-sm text-gray-400 mt-6">
                    Don't have an account?{" "}
                    <Link to="/signup" className="text-teal-500 font-medium hover:underline">Sign Up</Link>
                </p>
            </div>
        </div>
    );
}