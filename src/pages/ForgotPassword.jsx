import { useState } from "react";
import { auth } from "../firebase/config";
import { sendPasswordResetEmail } from "firebase/auth";
import { Link } from "react-router-dom";
import { GraduationCap, Mail, ArrowLeft, CheckCircle } from "lucide-react";

export default function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [sent, setSent] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleReset = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        if (!email.endsWith("@northsouth.edu")) {
            setError("Please use your NSU email address ending with @northsouth.edu");
            setLoading(false);
            return;
        }

        try {
            await sendPasswordResetEmail(auth, email);
            setSent(true);
        } catch (err) {
            if (err.code === "auth/user-not-found") {
                setError("No account found with this email.");
            } else if (err.code === "auth/invalid-email") {
                setError("Please enter a valid email address.");
            } else {
                setError("Something went wrong. Please try again.");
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

                {!sent ? (
                    <>
                        <div className="text-center mb-6">
                            <div className="bg-teal-50 rounded-full w-14 h-14 flex items-center justify-center mx-auto mb-3">
                                <Mail size={24} className="text-teal-500" />
                            </div>
                            <h2 className="text-xl font-semibold text-[#0A1628] mb-1">Forgot Password?</h2>
                            <p className="text-gray-400 text-sm">Enter your university email and we'll send you a reset link.</p>
                        </div>

                        {error && (
                            <div className="bg-red-50 border border-red-300 text-red-600 text-sm rounded-lg px-4 py-3 mb-4">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleReset} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-600 mb-1">University Email</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="yourname@northsouth.edu"
                                    className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-teal-500 hover:bg-teal-600 text-white font-semibold py-2.5 rounded-lg transition disabled:opacity-50"
                            >
                                {loading ? "Sending..." : "Send Reset Link"}
                            </button>
                        </form>
                    </>
                ) : (
                    /* Success State */
                    <div className="text-center py-4">
                        <div className="bg-green-50 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                            <CheckCircle size={32} className="text-green-500" />
                        </div>
                        <h2 className="text-xl font-semibold text-[#0A1628] mb-2">Email Sent!</h2>
                        <p className="text-gray-400 text-sm mb-2">
                            We sent a password reset link to:
                        </p>
                        <p className="text-teal-600 font-medium text-sm mb-6">{email}</p>
                        <p className="text-gray-300 text-xs mb-6">
                            Check your inbox and click the link to reset your password. The link expires in 1 hour.
                        </p>
                        <Link to="/login">
                            <button className="w-full bg-teal-500 hover:bg-teal-600 text-white font-semibold py-2.5 rounded-lg transition">
                                Back to Login
                            </button>
                        </Link>
                    </div>
                )}

                {/* Back to Login */}
                {!sent && (
                    <div className="mt-6 text-center">
                        <Link
                            to="/login"
                            className="text-sm text-gray-400 hover:text-teal-500 flex items-center justify-center gap-1 transition"
                        >
                            <ArrowLeft size={14} /> Back to Login
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}