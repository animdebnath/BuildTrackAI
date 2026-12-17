
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
    Building2,
    Mail,
    ArrowLeft,
    ArrowRight,
    CheckCircle2,
    ShieldCheck,
} from "lucide-react";

function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");
        setMessage("");

        if (!email.trim()) {
            setError("Please enter your email address.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setError("Please enter a valid email address.");
            return;
        }

        setMessage(
            "Your email has been validated. Password reset will be available after backend integration."
        );
    };

    return (
        <div className="min-h-screen bg-slate-50 flex">
            {/* Left Branding Panel */}
            <div className="hidden lg:flex lg:w-1/2 bg-[#0f1b2d] relative overflow-hidden flex-col justify-between p-12 text-white">
                <div className="absolute -top-32 -left-32 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl" />
                <div className="absolute -bottom-32 -right-20 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl" />

                <div className="relative z-10 flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-indigo-500 flex items-center justify-center">
                        <Building2 size={25} />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold tracking-wide">
                            BuildTrack AI
                        </h1>
                        <p className="text-xs text-slate-400">
                            Construction Management Platform
                        </p>
                    </div>
                </div>

                <div className="relative z-10 max-w-lg">
                    <div className="w-16 h-16 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center mb-7">
                        <ShieldCheck size={32} className="text-indigo-300" />
                    </div>

                    <h2 className="text-4xl xl:text-5xl font-bold leading-tight mb-6">
                        Your security is
                        <span className="text-indigo-400"> our priority.</span>
                    </h2>

                    <p className="text-slate-400 leading-7 text-base">
                        We help keep your construction management workspace
                        secure. Follow the password recovery process to regain
                        access to your account.
                    </p>
                </div>

                <p className="relative z-10 text-xs text-slate-500">
                    © 2026 BuildTrack AI. All rights reserved.
                </p>
            </div>

            {/* Forgot Password Form */}
            <div className="flex-1 flex items-center justify-center px-5 py-10 sm:px-8">
                <div className="w-full max-w-md">
                    <div className="lg:hidden flex items-center justify-center gap-3 mb-10">
                        <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
                            <Building2 size={23} />
                        </div>
                        <span className="text-xl font-bold text-slate-800">
                            BuildTrack AI
                        </span>
                    </div>

                    <Link
                        to="/login"
                        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600 transition mb-10"
                    >
                        <ArrowLeft size={17} />
                        Back to Login
                    </Link>

                    <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-6">
                        <Mail size={27} />
                    </div>

                    <div className="mb-8">
                        <p className="text-sm font-semibold text-indigo-600 mb-2">
                            ACCOUNT RECOVERY
                        </p>
                        <h2 className="text-3xl font-bold text-slate-900">
                            Forgot Password?
                        </h2>
                        <p className="text-sm text-slate-500 mt-3 leading-6">
                            No worries! Enter the email address associated
                            with your account. We will help you reset your
                            password.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Email Address
                            </label>

                            <div className="relative">
                                <Mail
                                    size={18}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => {
                                        setEmail(e.target.value);
                                        setError("");
                                        setMessage("");
                                    }}
                                    placeholder="you@example.com"
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10"
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                                {error}
                            </div>
                        )}

                        {message && (
                            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 flex items-start gap-2">
                                <CheckCircle2
                                    size={18}
                                    className="shrink-0 mt-0.5"
                                />
                                <span>{message}</span>
                            </div>
                        )}

                        <button
                            type="submit"
                            className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 hover:shadow-indigo-600/30 active:scale-[0.99]"
                        >
                            Send Reset Instructions
                            <ArrowRight size={18} />
                        </button>
                    </form>

                    <div className="mt-8 rounded-xl bg-slate-100 p-4">
                        <p className="text-xs text-slate-500 leading-5 text-center">
                            Password recovery requires a connected backend
                            email service. This page currently provides
                            frontend validation only.
                        </p>
                    </div>

                    <p className="text-center text-sm text-slate-500 mt-8">
                        Remember your password?{" "}
                        <Link
                            to="/login"
                            className="font-semibold text-indigo-600 hover:text-indigo-700"
                        >
                            Sign in
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default ForgotPassword;
