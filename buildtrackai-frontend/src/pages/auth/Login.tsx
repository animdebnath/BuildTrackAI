
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import authService from "../../services/authService";
import {
    Lock, Eye, EyeOff, Mail,
    ArrowRight, ShieldCheck, HardHat
} from "lucide-react";

/* Animated B logo */
function BLogo({ size = 27 }: { size?: number }) {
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

export default function Login() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(true);
    const [error, setError] = useState("");
    const [errorKey, setErrorKey] = useState(0);
    const [loading, setLoading] = useState(false);

    const fail = (msg: string) => {
        setError(msg);
        setErrorKey(k => k + 1);
    };

    // Real Backend Login
    const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");

        if (!email.trim() || !password) {
            fail("Please enter your email and password.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            fail("Please enter a valid email address.");
            return;
        }

        try {
            setLoading(true);

            const response = await authService.login({
                email: email.trim(),
                password,
            });

            if (response.success && response.token) {
                authService.saveAuthData(response);
                navigate("/dashboard", { replace: true });
            } else {
                fail(response.message || "Login failed. Please try again.");
            }
        } catch (error: unknown) {
            console.error("Login error:", error);

            if (axios.isAxiosError(error)) {
                const responseData = error.response?.data as {
                    message?: string;
                    title?: string;
                    errors?: Record<string, string[]>;
                } | undefined;

                const validationMessage = responseData?.errors
                    ? Object.values(responseData.errors).flat()[0]
                    : undefined;

                fail(
                    responseData?.message ||
                    validationMessage ||
                    responseData?.title ||
                    "Login failed. Please try again."
                );
            } else {
                fail(
                    error instanceof Error
                        ? error.message
                        : "An unexpected error occurred."
                );
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen bg-white">
            <style>{`
                .bt-rise { animation: btRise .7s cubic-bezier(.2,.8,.2,1) both; animation-delay: calc(var(--d, 0) * 1ms); }
                @keyframes btRise { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }

                .bt-left { animation: btLeft .8s cubic-bezier(.2,.8,.2,1) both; animation-delay: calc(var(--d, 0) * 1ms); }
                @keyframes btLeft { from { opacity: 0; transform: translateX(-24px); } to { opacity: 1; transform: none; } }

                .bt-pop { animation: btPop .6s cubic-bezier(.34,1.56,.64,1) both; animation-delay: calc(var(--d, 0) * 1ms); }
                @keyframes btPop { from { opacity: 0; transform: scale(.6); } to { opacity: 1; transform: none; } }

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
                    box-shadow: 0 0 0 0 rgba(99,102,241,.55);
                    animation: btPulse 2.8s 2s ease-out infinite;
                }
                @keyframes btPulse { 0% { box-shadow: 0 0 0 0 rgba(99,102,241,.5); } 70%,100% { box-shadow: 0 0 0 14px rgba(99,102,241,0); } }

                .bt-card { transition: transform .3s ease, background-color .3s ease, border-color .3s ease; }
                .bt-card:hover { transform: translateY(-4px); background-color: rgba(255,255,255,.08); border-color: rgba(255,255,255,.2); }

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

            {/* Left branding section */}
            <div className="relative hidden overflow-hidden bg-[#101c30] lg:flex lg:w-1/2 lg:flex-col lg:justify-between lg:p-12 xl:p-16">
                <div className="bt-float absolute -right-32 -top-32 h-96 w-96 rounded-full bg-indigo-500/10 blur-3xl" />
                <div className="bt-float-b absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl" />

                <div className="relative z-10">
                    <div className="bt-left flex items-center gap-3" style={{ ["--d" as string]: 100 }}>
                        <div className="bt-logo-box flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-white">
                            <BLogo size={27} />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold tracking-tight text-white">BuildTrack AI</h1>
                            <p className="text-xs text-slate-400">Construction Management Platform</p>
                        </div>
                    </div>
                </div>

                <div className="relative z-10 max-w-xl">
                    <div className="bt-left mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-indigo-200" style={{ ["--d" as string]: 250 }}>
                        <ShieldCheck size={15} />
                        Smarter Construction Management
                    </div>

                    <h2 className="text-4xl font-bold leading-tight tracking-tight text-white xl:text-5xl">
                        <span className="bt-left block" style={{ ["--d" as string]: 350 }}>Build smarter.</span>
                        <span className="bt-left block" style={{ ["--d" as string]: 480 }}>Manage better.</span>
                        <span className="bt-left block text-indigo-400" style={{ ["--d" as string]: 610 }}>Deliver faster.</span>
                    </h2>

                    <p className="bt-rise mt-6 max-w-md text-base leading-7 text-slate-400" style={{ ["--d" as string]: 800 }}>
                        Manage projects, monitor construction progress,
                        coordinate your team and keep every operation
                        under control — all in one place.
                    </p>

                    <div className="mt-10 grid grid-cols-2 gap-4">
                        <div className="bt-rise bt-card rounded-xl border border-white/10 bg-white/5 p-4" style={{ ["--d" as string]: 950 }}>
                            <HardHat size={22} className="text-indigo-400" />
                            <p className="mt-3 text-sm font-semibold text-white">Project Management</p>
                            <p className="mt-1 text-xs text-slate-400">Track every project efficiently.</p>
                        </div>

                        <div className="bt-rise bt-card rounded-xl border border-white/10 bg-white/5 p-4" style={{ ["--d" as string]: 1080 }}>
                            <ShieldCheck size={22} className="text-indigo-400" />
                            <p className="mt-3 text-sm font-semibold text-white">Operational Control</p>
                            <p className="mt-1 text-xs text-slate-400">Keep your team connected.</p>
                        </div>
                    </div>
                </div>

                <div className="bt-rise relative z-10 flex items-center justify-between text-xs text-slate-500" style={{ ["--d" as string]: 1200 }}>
                    <span>© {new Date().getFullYear()} BuildTrack AI</span>
                    <span>Construction Management System</span>
                </div>
            </div>

            {/* Right login section */}
            <div className="flex w-full items-center justify-center px-5 py-10 sm:px-10 lg:w-1/2">
                <div className="w-full max-w-md">
                    <div className="mb-10 lg:hidden">
                        <div className="bt-rise flex items-center gap-3" style={{ ["--d" as string]: 0 }}>
                            <div className="bt-logo-box flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white">
                                <BLogo size={25} />
                            </div>
                            <div>
                                <h1 className="text-lg font-bold text-slate-900">BuildTrack AI</h1>
                                <p className="text-xs text-slate-500">Construction Management Platform</p>
                            </div>
                        </div>
                    </div>

                    <div>
                        <div className="bt-pop mb-3 inline-flex rounded-lg bg-indigo-50 p-3 text-indigo-600" style={{ ["--d" as string]: 150 }}>
                            <Lock size={23} />
                        </div>

                        <h2 className="bt-rise text-3xl font-bold tracking-tight text-slate-900" style={{ ["--d" as string]: 250 }}>
                            Welcome back
                        </h2>

                        <p className="bt-rise mt-2 text-sm text-slate-500" style={{ ["--d" as string]: 330 }}>
                            Sign in to access your BuildTrack AI workspace.
                        </p>
                    </div>

                    <form onSubmit={handleLogin} className="mt-8 space-y-5">
                        <div className="bt-rise" style={{ ["--d" as string]: 420 }}>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Email Address
                            </label>

                            <div className="relative">
                                <Mail size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    placeholder="Enter your email"
                                    autoComplete="email"
                                    disabled={loading}
                                    className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                                />
                            </div>
                        </div>

                        <div className="bt-rise" style={{ ["--d" as string]: 510 }}>
                            <div className="mb-2 flex items-center justify-between">
                                <label className="text-sm font-semibold text-slate-700">Password</label>

                                <Link to="/forgot-password" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">
                                    Forgot password?
                                </Link>
                            </div>

                            <div className="relative">
                                <Lock size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />

                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    disabled={loading}
                                    className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-11 pr-12 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                                />


                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <label className="bt-rise flex cursor-pointer items-center gap-2.5" style={{ ["--d" as string]: 590 }}>
                            <input
                                type="checkbox"
                                checked={rememberMe}
                                onChange={e => setRememberMe(e.target.checked)}
                                className="h-4 w-4 rounded border-slate-300 accent-indigo-600"
                            />
                            <span className="text-sm text-slate-600">Remember me</span>
                        </label>

                        {error && (
                            <div
                                key={errorKey}
                                role="alert"
                                className="bt-shake rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm leading-relaxed text-rose-700"
                            >
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="bt-rise bt-btn flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                            style={{ ["--d" as string]: 670 }}
                        >
                            {loading ? "Signing In..." : "Sign In"}
                            {!loading && <ArrowRight size={17} className="bt-arrow" />}
                        </button>
                    </form>

                    <div className="bt-rise my-7 flex items-center gap-3" style={{ ["--d" as string]: 750 }}>
                        <div className="h-px flex-1 bg-slate-200" />
                        <span className="text-xs text-slate-400">Secure Workspace</span>
                        <div className="h-px flex-1 bg-slate-200" />
                    </div>

                    <p className="bt-rise text-center text-xs leading-relaxed text-slate-400" style={{ ["--d" as string]: 820 }}>
                        By signing in, you agree to use BuildTrack AI
                        according to your organization's access policies.
                    </p>

                    <p className="bt-rise mt-8 text-center text-xs text-slate-400" style={{ ["--d" as string]: 900 }}>
                        © {new Date().getFullYear()} BuildTrack AI. All rights reserved.
                    </p>
                </div>
            </div>
        </div>
    );
}
