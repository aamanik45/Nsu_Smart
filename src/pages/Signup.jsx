import { useState } from "react";
import { auth, db } from "../firebase/config";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { Link, useNavigate } from "react-router-dom";
import { GraduationCap } from "lucide-react";

export default function Signup() {
    const [form, setForm] = useState({
        studentId: "",
        email: "",
        password: "",
        confirmPassword: "",
    });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSignup = async (e) => {
        e.preventDefault();
        setError("");

        // Validations
        if (!form.email.endsWith("@northsouth.edu")) {
            return setError("Please use your NSU email address ending with @northsouth.edu");

        }
        if (form.password !== form.confirmPassword) {
            return setError("Passwords do not match.");
        }
        if (form.password.length < 6) {
            return setError("Password must be at least 6 characters.");
        }
        if (!form.studentId) {
            return setError("Student ID is required.");
        }

        try {
            setLoading(true);
            const userCredential = await createUserWithEmailAndPassword(
                auth, form.email, form.password
            );

            // Save extra info to Firestore
            await setDoc(doc(db, "users", userCredential.user.uid), {
                studentId: form.studentId,
                email: form.email,
                createdAt: new Date(),
                isVerified: false,
            });

            navigate("/dashboard");
        } catch (err) {
            if (err.code === "auth/email-already-in-use") {
                setError("This email is already registered.");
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

                {/* Header */}
                <div className="flex items-center justify-center gap-2 mb-6">
                    <GraduationCap className="text-teal-500" size={32} />
                    <h1 className="text-2xl font-bold text-[#0A1628]">NSU Smart</h1>
                </div>
                <h2 className="text-xl font-semibold text-center text-[#0A1628] mb-1">Create Account</h2>
                <p className="text-center text-gray-400 text-sm mb-6">Use your university email & student ID</p>

                {/* Error */}
                {error && (
                    <div className="bg-red-50 border border-red-300 text-red-600 text-sm rounded-lg px-4 py-3 mb-4">
                        {error}
                    </div>
                )}

                {/* Form */}
                <form onSubmit={handleSignup} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">Student ID</label>
                        <input
                            type="text"
                            name="studentId"
                            placeholder="e.g. 2021234567"
                            value={form.studentId}
                            onChange={handleChange}
                            className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
                            required
                        />
                    </div>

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
                            placeholder="Min. 6 characters"
                            value={form.password}
                            onChange={handleChange}
                            className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-600 mb-1">Confirm Password</label>
                        <input
                            type="password"
                            name="confirmPassword"
                            placeholder="Repeat your password"
                            value={form.confirmPassword}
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
                        {loading ? "Creating Account..." : "Sign Up"}
                    </button>
                </form>

                <p className="text-center text-sm text-gray-400 mt-6">
                    Already have an account?{" "}
                    <Link to="/login" className="text-teal-500 font-medium hover:underline">Login</Link>
                </p>
            </div>
        </div>
    );
}