import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import authService from "../../services/authService";

import {
    User,
    Mail,
    Phone,
    Lock,
    Eye,
    EyeOff,
    ArrowRight,
    CheckCircle2,
    ShieldCheck,
} from "lucide-react";

/* Animated "B" logo mark (draws itself on load) */
function BLogo({ size = 25 }: { size?: number }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className="overflow-visible">
            <path
                className="bt-draw"
                pathLength={100}
                d="M7 20 V4 H12.5 A3.5 3.5 0 0 1 12.5 11 H7 H13.5 A4.5 4.5 0 0 1 13.5 20 H7"
                stroke="white"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <circle className="bt-dot" cx="19" cy="5" r="2.2" fill="#c7d2fe" />
        </svg>
    );
}

const d = (ms: number) => ({ ["--d" as string]: ms });

function Register() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
    });

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [alertKey, setAlertKey] = useState(0);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
        setError("");
        setMessage("");
    };

    const fail = (msg: string) => {
        setError(msg);
        setAlertKey((k) => k + 1);
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");
        setMessage("");

        if (
            !formData.fullName.trim() ||
            !formData.email.trim() ||
            !formData.phone.trim() ||
            !formData.password ||
            !formData.confirmPassword
        ) {
            fail("Please fill in all required fields.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            fail("Please enter a valid email address.");
            return;
        }

        if (formData.password.length < 8) {
            fail("Password must be at least 8 characters long.");
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            fail("Passwords do not match.");
            return;
        }

        try {
            setLoading(true);

            const response = await authService.register({
                fullName: formData.fullName.trim(),
                email: formData.email.trim(),
                password: formData.password,
                confirmPassword: formData.confirmPassword,
            });

            if (response.success && response.token) {
                authService.saveAuthData(response);
                navigate("/dashboard", { replace: true });
            } else {
                fail(response.message || "Registration failed.");
            }
        } catch (error: unknown) {
            if (axios.isAxiosError(error)) {
                const data = error.response?.data as {
                    message?: string;
                    title?: string;
                    errors?: Record<string, string[]>;
                } | undefined;

                const validationMessage = data?.errors
                    ? Object.values(data.errors).flat()[0]
                    : undefined;

                fail(
                    data?.message ||
                    validationMessage ||
                    data?.title ||
                    "Unable to create account. Please try again."
                );
            } else {
                fail("Unable to connect to server. Please try again.");
            }
        } finally {
            setLoading(false);
        }
    };

    const inputClass =
        "w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10";

    return (
        <div className="min-h-screen bg-slate-50 flex">
            <style>{`
                .bt-rise { animation: btRise .7s cubic-bezier(.2,.8,.2,1) both; animation-delay: calc(var(--d, 0) * 1ms); }
                @keyframes btRise { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }

                .bt-left { animation: btLeft .8s cubic-bezier(.2,.8,.2,1) both; animation-delay: calc(var(--d, 0) * 1ms); }
                @keyframes btLeft { from { opacity: 0; transform: translateX(-24px); } to { opacity: 1; transform: none; } }

                .bt-pop { animation: btPop .5s cubic-bezier(.34,1.56,.64,1) both; animation-delay: calc(var(--d, 0) * 1ms); }
                @keyframes btPop { from { opacity: 0; transform: scale(.85); } to { opacity: 1; transform: none; } }

                .bt-float { animation: btFloat 9s ease-in-out infinite; }
                .bt-float-b { animation: btFloat 11s ease-in-out infinite reverse; }
                @keyframes btFloat { 0%,100% { transform: translate(0,0); } 50% { transform: translate(24px,18px); } }

                .bt-draw { stroke-dasharray: 100; stroke-dashoffset: 100; animation: btDraw 1.1s .3s cubic-bezier(.4,0,.2,1) forwards; }
                @keyframes btDraw { to { stroke-dashoffset: 0; } }
                .bt-dot { opacity: 0; transform-box: fill-box; transform-origin: center; animation: btDot .5s 1.2s cubic-bezier(.34,1.56,.64,1) forwards; }
                @keyframes btDot { from { opacity: 0; transform: scale(0); } to { opacity: 1; transform: scale(1); } }

                .bt-logo-box { position: relative; }
                .bt-logo-box::after {
                    content: ""; position: absolute; inset: 0; border-radius: inherit;
                    animation: btPulse 2.8s 2s ease-out infinite;
                }
                @keyframes btPulse { 0% { box-shadow: 0 0 0 0 rgba(99,102,241,.5); } 70%,100% { box-shadow: 0 0 0 14px rgba(99,102,241,0); } }

                .bt-check { transition: transform .25s ease; }
                .bt-check:hover { transform: translateX(6px); }

                .bt-field { transition: transform .2s ease; }
                .bt-field:focus-within { transform: translateY(-2px); }

                .bt-btn { position: relative; overflow: hidden; }
                .bt-btn::after {
                    content: ""; position: absolute; inset: 0; transform: translateX(-120%);
                    background: linear-gradient(100deg, transparent 30%, rgba(255,255,255,.3) 50%, transparent 70%);
                    transition: transform .7s ease;
                }
                .bt-btn:hover::after { transform: translateX(120%); }
                .bt-btn:hover .bt-arrow { transform: translateX(4px); }
                .bt-arrow { transition: transform .25s ease; }

                .bt-shake { animation: btShake .45s cubic-bezier(.36,.07,.19,.97); }
                @keyframes btShake { 10%,90% { transform: translateX(-1px); } 20%,80% { transform: translateX(3px); } 30%,50%,70% { transform: translateX(-5px); } 40%,60% { transform: translateX(5px); } }

                @media (prefers-reduced-motion: reduce) {
                    .bt-rise, .bt-left, .bt-pop, .bt-float, .bt-float-b, .bt-draw, .bt-dot, .bt-logo-box::after, .bt-shake { animation: none !important; opacity: 1; stroke-dashoffset: 0; }
                }
            `}</style>

            {/* Left Branding Panel */}
            <div className="hidden lg:flex lg:w-1/2 bg-[#0f1b2d] relative overflow-hidden flex-col justify-between p-12 text-white">
                <div className="bt-float absolute -top-32 -left-32 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl" />
                <div className="bt-float-b absolute -bottom-32 -right-20 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl" />

                <div className="bt-left relative z-10 flex items-center gap-3" style={d(100)}>
                    <div className="bt-logo-box w-11 h-11 rounded-xl bg-indigo-500 flex items-center justify-center">
                        <BLogo size={25} />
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
                    <span className="bt-left inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-400/10 px-4 py-2 text-xs font-medium text-indigo-200 mb-6" style={d(250)}>
                        <ShieldCheck size={15} />
                        Build smarter. Manage better.
                    </span>

                    <h2 className="text-4xl xl:text-5xl font-bold leading-tight mb-6">
                        <span className="bt-left block" style={d(350)}>Start building your</span>
                        <span className="bt-left block" style={d(480)}>
                            <span className="text-indigo-400">future </span>
                            with us.
                        </span>
                    </h2>

                    <p className="bt-rise text-slate-400 leading-7 text-base" style={d(700)}>
                        Bring your construction projects, teams, materials,
                        expenses, and progress reports together in one
                        intelligent management platform.
                    </p>

                    <div className="mt-10 space-y-5">
                        {[
                            "Manage multiple construction projects",
                            "Track tasks, materials and expenses",
                            "Monitor site progress in one place",
                        ].map((item, i) => (
                            <div
                                key={item}
                                className="bt-left bt-check flex items-center gap-3"
                                style={d(900 + i * 130)}
                            >
                                <CheckCircle2
                                    size={19}
                                    className="text-indigo-400 shrink-0"
                                />
                                <span className="text-sm text-slate-300">
                                    {item}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <p className="bt-rise relative z-10 text-xs text-slate-500" style={d(1300)}>
                    © 2026 BuildTrack AI. All rights reserved.
                </p>
            </div>

            {/* Registration Form */}
            <div className="flex-1 flex items-center justify-center px-5 py-10 sm:px-8">
                <div className="w-full max-w-md">
                    <div className="bt-rise lg:hidden flex items-center justify-center gap-3 mb-8" style={d(0)}>
                        <div className="bt-logo-box w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
                            <BLogo size={23} />
                        </div>
                        <span className="text-xl font-bold text-slate-800">
                            BuildTrack AI
                        </span>
                    </div>

                    <div className="mb-8">
                        <p className="bt-rise text-sm font-semibold text-indigo-600 mb-2" style={d(100)}>
                            GET STARTED
                        </p>
                        <h2 className="bt-rise text-3xl font-bold text-slate-900" style={d(180)}>
                            Create your account
                        </h2>
                        <p className="bt-rise text-sm text-slate-500 mt-2" style={d(260)}>
                            Join BuildTrack AI and manage your projects smarter.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Full Name */}
                        <div className="bt-rise" style={d(340)}>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Full Name
                            </label>
                            <div className="bt-field relative">
                                <User
                                    size={18}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                />
                                <input
                                    type="text"
                                    name="fullName"
                                    value={formData.fullName}
                                    onChange={handleChange}
                                    placeholder="Enter your full name"
                                    className={inputClass}
                                />
                            </div>
                        </div>

                        {/* Email */}
                        <div className="bt-rise" style={d(420)}>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Email Address
                            </label>
                            <div className="bt-field relative">
                                <Mail
                                    size={18}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                />
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="you@example.com"
                                    className={inputClass}
                                />
                            </div>
                        </div>

                        {/* Phone */}
                        <div className="bt-rise" style={d(500)}>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Phone Number
                            </label>
                            <div className="bt-field relative">
                                <Phone
                                    size={18}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                />
                                <input
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    placeholder="+880 1XXXXXXXXX"
                                    className={inputClass}
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div className="bt-rise" style={d(580)}>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Password
                            </label>
                            <div className="bt-field relative">
                                <Lock
                                    size={18}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Minimum 8 characters"
                                    className={`${inputClass} pr-12`}
                                />
                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                                >
                                    {showPassword ? (
                                        <EyeOff size={18} />
                                    ) : (
                                        <Eye size={18} />
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Confirm Password */}
                        <div className="bt-rise" style={d(660)}>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Confirm Password
                            </label>
                            <div className="bt-field relative">
                                <Lock
                                    size={18}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                />
                                <input
                                    type={
                                        showConfirmPassword
                                            ? "text"
                                            : "password"
                                    }
                                    name="confirmPassword"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    placeholder="Re-enter your password"
                                    className={`${inputClass} pr-12`}
                                />
                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowConfirmPassword(
                                            !showConfirmPassword
                                        )
                                    }
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                                >
                                    {showConfirmPassword ? (
                                        <EyeOff size={18} />
                                    ) : (
                                        <Eye size={18} />
                                    )}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <div
                                key={`e${alertKey}`}
                                className="bt-shake rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
                            >
                                {error}
                            </div>
                        )}

                        {message && (
                            <div
                                key={`m${alertKey}`}
                                className="bt-pop rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
                            >
                                {message}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="bt-rise bt-btn w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 hover:shadow-indigo-600/30 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                            style={d(740)}
                        >
                            {loading ? "Creating Account..." : "Create Account"}

                            {!loading && (
                                <ArrowRight size={18} className="bt-arrow" />
                            )}
                        </button>
                    </form>

                    <p className="bt-rise text-center text-sm text-slate-500 mt-7" style={d(820)}>
                        Already have an account?{" "}
                        <Link
                            to="/login"
                            className="font-semibold text-indigo-600 hover:text-indigo-700"
                        >
                            Sign in
                        </Link>
                    </p>

                    <p className="bt-rise text-center text-xs text-slate-400 mt-8" style={d(900)}>
                        By creating an account, you agree to our Terms of
                        Service and Privacy Policy.
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Register;