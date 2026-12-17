
import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";

import {
    Building2,
    Users,
    Wallet,
    ClipboardList,
    ArrowUpRight,
    ArrowDownRight,
    Plus,
    Search,
    CalendarDays,
    MoreHorizontal,
    Clock3,
    CheckCircle2,
    AlertTriangle,
    HardHat,
    X,
    Activity,
    ChevronDown,
} from "lucide-react";

type ProjectStatus = "In Progress" | "Completed" | "Delayed";

type Project = {
    id: number;
    name: string;
    location: string;
    progress: number;
    status: ProjectStatus;
    budget: string;
    manager: string;
};

const initialProjects: Project[] = [
    {
        id: 1,
        name: "AIUB Smart Construction",
        location: "Dhaka, Bangladesh",
        progress: 75,
        status: "In Progress",
        budget: "৳2.5M",
        manager: "Rahim Ahmed",
    },
    {
        id: 2,
        name: "Residential Building",
        location: "Uttara, Dhaka",
        progress: 55,
        status: "In Progress",
        budget: "৳1.8M",
        manager: "Karim Hasan",
    },
    {
        id: 3,
        name: "Commercial Complex",
        location: "Gulshan, Dhaka",
        progress: 90,
        status: "In Progress",
        budget: "৳4.2M",
        manager: "Sakib Khan",
    },
    {
        id: 4,
        name: "Office Renovation",
        location: "Banani, Dhaka",
        progress: 100,
        status: "Completed",
        budget: "৳950K",
        manager: "Nafis Rahman",
    },
    {
        id: 5,
        name: "Highway Development",
        location: "Gazipur, Bangladesh",
        progress: 35,
        status: "Delayed",
        budget: "৳3.1M",
        manager: "Tanvir Islam",
    },
];

const expenseData = [
    { month: "Jul", expense: 420000, budget: 500000 },
    { month: "Aug", expense: 580000, budget: 600000 },
    { month: "Sep", expense: 490000, budget: 650000 },
    { month: "Oct", expense: 720000, budget: 700000 },
    { month: "Nov", expense: 610000, budget: 750000 },
    { month: "Dec", expense: 840000, budget: 800000 },
];

const activities = [
    {
        title: "Material request approved",
        description: "Cement · AIUB Smart Construction",
        time: "Today, 10:30 AM",
        icon: CheckCircle2,
        color: "text-emerald-700 bg-emerald-50 ring-emerald-100",
    },
    {
        title: "New project created",
        description: "Office Renovation",
        time: "Yesterday",
        icon: Building2,
        color: "text-blue-700 bg-blue-50 ring-blue-100",
    },
    {
        title: "Progress report submitted",
        description: "Residential Building",
        time: "Yesterday",
        icon: ClipboardList,
        color: "text-violet-700 bg-violet-50 ring-violet-100",
    },
    {
        title: "Site issue reported",
        description: "Highway Development",
        time: "2 days ago",
        icon: AlertTriangle,
        color: "text-amber-700 bg-amber-50 ring-amber-100",
    },
];

const statusStyles: Record<
    ProjectStatus,
    { badge: string; dot: string; bar: string }
> = {
    "In Progress": {
        badge: "bg-blue-50 text-blue-700 ring-blue-600/15",
        dot: "bg-blue-500",
        bar: "bg-blue-600",
    },
    Completed: {
        badge: "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
        dot: "bg-emerald-500",
        bar: "bg-emerald-500",
    },
    Delayed: {
        badge: "bg-amber-50 text-amber-800 ring-amber-600/20",
        dot: "bg-amber-500",
        bar: "bg-amber-500",
    },
};

function AnimatedNumber({
    value,
    duration = 1200,
}: {
    value: number;
    duration?: number;
}) {
    const [count, setCount] = useState(0);

    useEffect(() => {
        let frame = 0;
        const totalFrames = 50;
        const interval = duration / totalFrames;

        const timer = window.setInterval(() => {
            frame++;

            const progress = Math.min(frame / totalFrames, 1);
            const eased = 1 - Math.pow(1 - progress, 3);

            setCount(Math.round(value * eased));

            if (frame >= totalFrames) {
                window.clearInterval(timer);
            }
        }, interval);

        return () => window.clearInterval(timer);
    }, [value, duration]);

    return <>{count.toLocaleString("en-US")}</>;
}

export default function Dashboard() {
    const [projects, setProjects] = useState<Project[]>(initialProjects);

    const [filter, setFilter] = useState("All");
    const [search, setSearch] = useState("");
    const [showAll, setShowAll] = useState(false);

    const [showModal, setShowModal] = useState(false);
    const [projectName, setProjectName] = useState("");
    const [projectLocation, setProjectLocation] = useState("");

    const [toast, setToast] = useState("");
    const [chartMode, setChartMode] = useState<"expense" | "budget">(
        "expense"
    );

    const [newProjectStatus, setNewProjectStatus] =
        useState<ProjectStatus>("In Progress");

    const filteredProjects = useMemo(() => {
        return projects.filter((project) => {
            const matchesFilter =
                filter === "All" || project.status === filter;

            const matchesSearch =
                project.name.toLowerCase().includes(search.toLowerCase()) ||
                project.location.toLowerCase().includes(search.toLowerCase());

            return matchesFilter && matchesSearch;
        });
    }, [projects, filter, search]);

    const visibleProjects = showAll
        ? filteredProjects
        : filteredProjects.slice(0, 4);

    const notify = (message: string) => {
        setToast(message);
        window.setTimeout(() => setToast(""), 2800);
    };

    const handleAddProject = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!projectName.trim() || !projectLocation.trim()) return;

        const newProject: Project = {
            id: Date.now(),
            name: projectName.trim(),
            location: projectLocation.trim(),
            progress: 0,
            status: newProjectStatus,
            budget: "Not set",
            manager: "Admin User",
        };

        setProjects((previous) => [newProject, ...previous]);

        setProjectName("");
        setProjectLocation("");
        setNewProjectStatus("In Progress");

        setShowModal(false);
        setFilter("All");
        setSearch("");

        notify("Project added successfully!");
    };

    // Native SVG chart calculations
    const chartValues = expenseData.map((item) => item[chartMode]);
    const chartMax = Math.max(...chartValues, 1);
    const chartMin = 0;

    const chartPoints = chartValues.map((value, index) => {
        const x = 55 + index * 100;
        const y =
            195 - ((value - chartMin) / (chartMax - chartMin)) * 145;

        return {
            x,
            y,
            value,
            month: expenseData[index].month,
        };
    });

    const chartLine = chartPoints
        .map((point, index) =>
            `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`
        )
        .join(" ");

    const chartArea = `${chartLine} L 555 195 L 55 195 Z`;

    const gridLevels = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ({
        y: 195 - ratio * 145,
        label:
            ratio === 0
                ? "0"
                : `${Math.round(
                    (chartMax * ratio) / 1000
                ).toLocaleString("en-US")}k`,
    }));

    const stats = [
        {
            title: "Total Projects",
            value: projects.length,
            suffix: "",
            change: "+12.5%",
            positive: true,
            icon: Building2,
            iconColor: "text-blue-700",
            iconBg: "bg-blue-50 ring-blue-100",
            accent: "bg-blue-600",
            description: "Compared to last month",
        },
        {
            title: "Active Tasks",
            value: 48,
            suffix: "",
            change: "+8.2%",
            positive: true,
            icon: ClipboardList,
            iconColor: "text-violet-700",
            iconBg: "bg-violet-50 ring-violet-100",
            accent: "bg-violet-500",
            description: "Compared to last month",
        },
        {
            title: "Team Members",
            value: 36,
            suffix: "",
            change: "+4.5%",
            positive: true,
            icon: Users,
            iconColor: "text-emerald-700",
            iconBg: "bg-emerald-50 ring-emerald-100",
            accent: "bg-emerald-500",
            description: "Compared to last month",
        },
        {
            title: "Total Expenses",
            value: 8.4,
            suffix: "M",
            change: "-2.4%",
            positive: false,
            icon: Wallet,
            iconColor: "text-amber-700",
            iconBg: "bg-amber-50 ring-amber-100",
            accent: "bg-amber-500",
            description: "Compared to last month",
        },
    ];

    return (
        <div className="bt-root w-full min-w-0 space-y-6 sm:space-y-8">

            <style>{`
    .bt-root {
        font-family: 'DM Sans', ui-sans-serif, system-ui, sans-serif;
        color: #0f1b2d;
    }

    .bt-display {
        font-family: 'Bricolage Grotesque', 'DM Sans', ui-sans-serif, system-ui, sans-serif;
        letter-spacing: -0.02em;
    }

    .bt-num {
        font-variant-numeric: tabular-nums;
    }

    .bt-blueprint {
        background-color: #0f1b2d;
        background-image:
            linear-gradient(rgba(148,163,184,0.10) 1px, transparent 1px),
            linear-gradient(90deg, rgba(148,163,184,0.10) 1px, transparent 1px),
            linear-gradient(rgba(148,163,184,0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(148,163,184,0.05) 1px, transparent 1px);
        background-size: 96px 96px, 96px 96px, 24px 24px, 24px 24px;
    }

    /* ===========================
       DARK MODE
    ============================ */

    .dark .bt-root {
        color: #e2e8f0;
    }

    /* Cards and panels */
    .dark .bt-root .bg-white {
        background-color: #1e293b;
    }

    .dark .bt-root .bg-slate-50,
    .dark .bt-root [class~="bg-slate-50/60"],
    .dark .bt-root [class~="bg-slate-50/80"] {
        background-color: #172337;
    }

    .dark .bt-root .bg-slate-100 {
        background-color: #334155;
    }

    /* Borders */
    .dark .bt-root .border-slate-100,
    .dark .bt-root .border-slate-200,
    .dark .bt-root .border-slate-200/80 {
        border-color: #334155;
    }

    .dark .bt-root .divide-slate-100 > :not(:last-child) {
        border-color: #334155;
    }

    /* Text */
    .dark .bt-root .text-slate-900,
    .dark .bt-root .text-slate-800 {
        color: #f1f5f9;
    }

    .dark .bt-root .text-slate-700,
    .dark .bt-root .text-slate-600 {
        color: #cbd5e1;
    }

    .dark .bt-root .text-slate-500,
    .dark .bt-root .text-slate-400 {
        color: #94a3b8;
    }

    /* Inputs */
    .dark .bt-root input,
    .dark .bt-root select {
        color: #f1f5f9;
    }

    .dark .bt-root input::placeholder {
        color: #94a3b8;
    }

    /* Hover states */
    .dark .bt-root [class~="hover:bg-slate-50/80"]:hover,
    .dark .bt-root [class~="hover:bg-slate-100"]:hover {
        background-color: #334155;
    }

    .dark .bt-root [class~="hover:text-slate-800"]:hover {
        color: #f1f5f9;
    }

    /* Rings */
    .dark .bt-root .ring-slate-200/70 {
        --tw-ring-color: #475569;
    }

    /* SVG Chart */
    .dark .bt-root svg text {
        fill: #94a3b8;
    }

    .dark .bt-root svg line {
        stroke: #475569;
    }

    /* Table */
    .dark .bt-root tbody tr:hover {
        background-color: #263449;
    }

    /* Modal */
    .dark .bt-root input,
    .dark .bt-root select {
        background-color: #172337;
        border-color: #475569;
    }

    .dark .bt-root input:focus,
    .dark .bt-root select:focus {
        background-color: #1e293b;
    }

    /* Animation */
    @keyframes fadeUp {
        from {
            opacity: 0;
            transform: translateY(10px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }

    .bt-root :is(button, input, select):focus-visible {
        outline: 2px solid #3b5bdb;
        outline-offset: 2px;
    }

    @media (prefers-reduced-motion: reduce) {
        .bt-root *,
        .bt-root *::before,
        .bt-root *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
        }
    }
`}</style>


            {/* Welcome Header */}
            <section className="bt-blueprint relative overflow-hidden rounded-3xl p-6 text-white shadow-[0_20px_50px_-20px_rgba(15,27,45,0.6)] sm:p-8">
                <div
                    aria-hidden
                    className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl"
                />

                <div
                    aria-hidden
                    className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-amber-400/10 blur-3xl"
                />

                <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
                    <div>
                        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 ring-1 ring-white/15 backdrop-blur">
                            <span className="relative flex h-2 w-2">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                            </span>

                            <p className="text-xs font-medium text-slate-200">
                                Construction Management
                            </p>
                        </div>

                        <h1 className="bt-display text-3xl font-bold text-white sm:text-4xl">
                            Dashboard Overview
                        </h1>

                        <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-300">
                            Welcome back, Admin! Here's what's happening with
                            your projects.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-2 rounded-xl bg-white/10 px-3.5 py-2.5 text-sm text-slate-100 ring-1 ring-white/15 backdrop-blur">
                            <CalendarDays size={17} className="text-slate-300" />
                            <span>December 2026</span>
                            <ChevronDown size={15} className="text-slate-400" />
                        </div>

                        <button
                            onClick={() => setShowModal(true)}
                            className="flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 shadow-lg shadow-black/20 transition hover:bg-blue-50 active:scale-[0.98]"
                        >
                            <Plus size={18} />
                            New Project
                        </button>
                    </div>
                </div>
            </section>

            {/* Statistics */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
                {stats.map((item, index) => {
                    const Icon = item.icon;

                    return (
                        <div
                            key={item.title}
                            style={{ animationDelay: `${index * 100}ms` }}
                            className="group relative min-w-0 animate-[fadeUp_0.5s_ease-out_both] overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,27,45,0.04)] transition duration-300 hover:border-slate-300 hover:shadow-[0_12px_30px_-12px_rgba(15,27,45,0.18)] sm:p-6"
                        >
                            <span
                                aria-hidden
                                className={`absolute inset-x-0 top-0 h-[3px] ${item.accent} opacity-80`}
                            />

                            <div className="flex items-center justify-between gap-3">
                                <div
                                    className={`rounded-xl p-3 ring-1 ${item.iconBg}`}
                                >
                                    <Icon
                                        size={22}
                                        className={item.iconColor}
                                    />
                                </div>

                                <span
                                    className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${item.positive
                                            ? "bg-emerald-50 text-emerald-700 ring-emerald-600/15"
                                            : "bg-rose-50 text-rose-600 ring-rose-600/15"
                                        }`}
                                >
                                    {item.positive ? (
                                        <ArrowUpRight size={14} />
                                    ) : (
                                        <ArrowDownRight size={14} />
                                    )}
                                    {item.change}
                                </span>
                            </div>

                            <p className="mt-5 text-sm font-medium text-slate-500">
                                {item.title}
                            </p>

                            <div className="mt-1 flex items-baseline gap-1">
                                {item.title === "Total Expenses" && (
                                    <span className="bt-display text-2xl font-bold text-slate-400">
                                        ৳
                                    </span>
                                )}

                                <h2 className="bt-display bt-num text-4xl font-bold text-slate-900">
                                    {item.title === "Total Expenses" ? (
                                        <>
                                            <AnimatedNumber value={84} />
                                            <span className="text-2xl text-slate-500">
                                                {item.suffix}
                                            </span>
                                        </>
                                    ) : (
                                        <AnimatedNumber value={item.value} />
                                    )}
                                </h2>
                            </div>

                            <p className="mt-2 text-xs text-slate-400">
                                {item.description}
                            </p>
                        </div>
                    );
                })}
            </section>

            {/* Main Analytics */}
            <section className="grid min-w-0 grid-cols-1 gap-6 2xl:grid-cols-3">
                {/* Expense Chart */}
                <div className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,27,45,0.04)] sm:p-6 2xl:col-span-2">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h2 className="bt-display text-lg font-bold text-slate-900">
                                Financial Overview
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Monthly expense and budget tracking
                            </p>
                        </div>

                        <div className="flex rounded-xl bg-slate-100 p-1 ring-1 ring-inset ring-slate-200/70">
                            <button
                                onClick={() => setChartMode("expense")}
                                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${chartMode === "expense"
                                        ? "bg-white text-blue-700 shadow-sm ring-1 ring-slate-200"
                                        : "text-slate-500 hover:text-slate-800"
                                    }`}
                            >
                                Expenses
                            </button>

                            <button
                                onClick={() => setChartMode("budget")}
                                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${chartMode === "budget"
                                        ? "bg-white text-blue-700 shadow-sm ring-1 ring-slate-200"
                                        : "text-slate-500 hover:text-slate-800"
                                    }`}
                            >
                                Budget
                            </button>
                        </div>
                    </div>

                    {/* Responsive Native SVG Chart */}
                    <div className="mt-6 w-full">
                        <svg
                            viewBox="0 0 600 250"
                            className="h-auto w-full overflow-visible"
                            role="img"
                            aria-label={`Monthly ${chartMode} chart`}
                        >
                            <defs>
                                <linearGradient
                                    id="financialChartGradient"
                                    x1="0"
                                    y1="0"
                                    x2="0"
                                    y2="1"
                                >
                                    <stop
                                        offset="0%"
                                        stopColor="#3b5bdb"
                                        stopOpacity="0.28"
                                    />
                                    <stop
                                        offset="100%"
                                        stopColor="#3b5bdb"
                                        stopOpacity="0"
                                    />
                                </linearGradient>
                            </defs>

                            {gridLevels.map((level) => (
                                <g key={level.y}>
                                    <line
                                        x1="55"
                                        y1={level.y}
                                        x2="555"
                                        y2={level.y}
                                        stroke="#e2e8f0"
                                        strokeDasharray={
                                            level.label === "0"
                                                ? undefined
                                                : "3 5"
                                        }
                                    />

                                    <text
                                        x="42"
                                        y={level.y + 4}
                                        textAnchor="end"
                                        fill="#94a3b8"
                                        fontSize="11"
                                    >
                                        {level.label}
                                    </text>
                                </g>
                            ))}

                            <path
                                d={chartArea}
                                fill="url(#financialChartGradient)"
                                className="transition-all duration-500"
                            />

                            <path
                                d={chartLine}
                                fill="none"
                                stroke="#3b5bdb"
                                strokeWidth="3"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="transition-all duration-500"
                            />

                            {chartPoints.map((point, index) => {
                                const isLast =
                                    index === chartPoints.length - 1;

                                return (
                                    <g key={point.month}>
                                        <circle
                                            cx={point.x}
                                            cy={point.y}
                                            r={isLast ? 12 : 10}
                                            fill="#3b5bdb"
                                            fillOpacity={isLast ? 0.18 : 0.1}
                                        />

                                        <circle
                                            cx={point.x}
                                            cy={point.y}
                                            r={isLast ? 6 : 5}
                                            fill={isLast ? "#3b5bdb" : "white"}
                                            stroke={
                                                isLast ? "white" : "#3b5bdb"
                                            }
                                            strokeWidth="2.5"
                                        >
                                            <title>
                                                {`${point.month}: ৳${point.value.toLocaleString(
                                                    "en-US"
                                                )}`}
                                            </title>
                                        </circle>

                                        <text
                                            x={point.x}
                                            y="228"
                                            textAnchor="middle"
                                            fill={
                                                isLast ? "#0f1b2d" : "#94a3b8"
                                            }
                                            fontSize="12"
                                            fontWeight={isLast ? 700 : 500}
                                        >
                                            {point.month}
                                        </text>
                                    </g>
                                );
                            })}
                        </svg>

                        <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                            <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />

                            {chartMode === "expense"
                                ? "Monthly Expenses"
                                : "Monthly Budget"}

                            <span className="ml-auto text-slate-400">
                                Hover over points to see exact values
                            </span>
                        </div>
                    </div>
                </div>

                {/* Project Summary */}
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,27,45,0.04)] sm:p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="bt-display text-lg font-bold text-slate-900">
                                Project Summary
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Current project status
                            </p>
                        </div>

                        <MoreHorizontal
                            className="text-slate-400"
                            size={22}
                        />
                    </div>

                    <div className="mt-7 space-y-6">
                        {[
                            {
                                label: "In Progress",
                                count: projects.filter(
                                    (p) => p.status === "In Progress"
                                ).length,
                                color: "bg-blue-600",
                            },
                            {
                                label: "Completed",
                                count: projects.filter(
                                    (p) => p.status === "Completed"
                                ).length,
                                color: "bg-emerald-500",
                            },
                            {
                                label: "Delayed",
                                count: projects.filter(
                                    (p) => p.status === "Delayed"
                                ).length,
                                color: "bg-amber-500",
                            },
                        ].map((item) => (
                            <div key={item.label}>
                                <div className="mb-2 flex items-center justify-between text-sm">
                                    <span className="flex items-center gap-2 font-medium text-slate-600">
                                        <span
                                            className={`h-2 w-2 rounded-full ${item.color}`}
                                        />
                                        {item.label}
                                    </span>

                                    <span className="bt-num font-bold text-slate-900">
                                        {item.count}
                                    </span>
                                </div>

                                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                                    <div
                                        className={`h-full rounded-full ${item.color} transition-all duration-700`}
                                        style={{
                                            width: `${projects.length
                                                    ? (item.count /
                                                        projects.length) *
                                                    100
                                                    : 0
                                                }%`,
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-8 rounded-xl bg-slate-50 p-4 ring-1 ring-inset ring-slate-200/80">
                        <div className="flex items-center gap-2 text-blue-700">
                            <Activity size={18} />
                            <span className="text-sm font-bold">
                                Project health
                            </span>
                        </div>

                        <p className="bt-display bt-num mt-2 text-3xl font-bold text-slate-900">
                            {projects.length
                                ? Math.round(
                                    projects.reduce(
                                        (sum, p) => sum + p.progress,
                                        0
                                    ) / projects.length
                                )
                                : 0}
                            %
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                            Average project completion
                        </p>
                    </div>
                </div>
            </section>

            {/* Projects and Activity */}
            <section className="grid min-w-0 grid-cols-1 gap-6 2xl:grid-cols-3">
                {/* Projects Table */}
                <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,27,45,0.04)] 2xl:col-span-2">
                    <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:p-6">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="bt-display text-lg font-bold text-slate-900">
                                    Active Projects
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Monitor your construction projects
                                </p>
                            </div>

                            <button
                                onClick={() => setShowAll(!showAll)}
                                className="rounded-lg px-3 py-1.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
                            >
                                {showAll ? "Show Less" : "View All"}
                            </button>
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex flex-wrap gap-2">
                                {[
                                    "All",
                                    "In Progress",
                                    "Completed",
                                    "Delayed",
                                ].map((status) => (
                                    <button
                                        key={status}
                                        onClick={() => setFilter(status)}
                                        className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${filter === status
                                                ? "bg-slate-900 text-white shadow-md shadow-slate-900/20"
                                                : "bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-800"
                                            }`}
                                    >
                                        {status}
                                    </button>
                                ))}
                            </div>

                            <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/60 px-3 py-2 transition focus-within:border-blue-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10">
                                <Search
                                    size={16}
                                    className="text-slate-400"
                                />

                                <input
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                    placeholder="Search projects..."
                                    className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-slate-400 sm:w-40"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[650px] text-left">
                            <thead className="bg-slate-50/80">
                                <tr className="text-xs text-slate-500">
                                    <th className="px-6 py-3.5 font-semibold">
                                        Project
                                    </th>
                                    <th className="px-6 py-3.5 font-semibold">
                                        Progress
                                    </th>
                                    <th className="px-6 py-3.5 font-semibold">
                                        Budget
                                    </th>
                                    <th className="px-6 py-3.5 font-semibold">
                                        Status
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {visibleProjects.map((project) => (
                                    <tr
                                        key={project.id}
                                        className="transition hover:bg-slate-50/80"
                                    >
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="rounded-xl bg-slate-100 p-2.5 text-slate-600 ring-1 ring-slate-200/70">
                                                    <Building2 size={18} />
                                                </div>

                                                <div>
                                                    <p className="text-sm font-semibold text-slate-900">
                                                        {project.name}
                                                    </p>

                                                    <p className="mt-0.5 text-xs text-slate-400">
                                                        {project.location}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100">
                                                    <div
                                                        className={`h-full rounded-full ${statusStyles[
                                                                project.status
                                                            ].bar
                                                            } transition-all duration-700`}
                                                        style={{
                                                            width: `${project.progress}%`,
                                                        }}
                                                    />
                                                </div>

                                                <span className="bt-num text-xs font-bold text-slate-600">
                                                    {project.progress}%
                                                </span>
                                            </div>
                                        </td>

                                        <td className="bt-num px-6 py-4 text-sm font-medium text-slate-700">
                                            {project.budget}
                                        </td>

                                        <td className="px-6 py-4">
                                            <span
                                                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ${statusStyles[
                                                        project.status
                                                    ].badge
                                                    }`}
                                            >
                                                <span
                                                    className={`h-1.5 w-1.5 rounded-full ${statusStyles[
                                                            project.status
                                                        ].dot
                                                        }`}
                                                />

                                                {project.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}

                                {visibleProjects.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={4}
                                            className="px-6 py-12 text-center text-sm text-slate-400"
                                        >
                                            No matching projects found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Recent Activity */}
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,27,45,0.04)] sm:p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="bt-display text-lg font-bold text-slate-900">
                                Recent Activity
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Latest project updates
                            </p>
                        </div>

                        <button
                            onClick={() =>
                                notify("All activities are up to date.")
                            }
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-blue-700"
                            aria-label="Activity options"
                        >
                            <MoreHorizontal size={20} />
                        </button>
                    </div>

                    <div className="mt-6 space-y-5">
                        {activities.map((activity, index) => {
                            const Icon = activity.icon;

                            return (
                                <div
                                    key={activity.title}
                                    style={{
                                        animationDelay: `${index * 100}ms`,
                                    }}
                                    className="relative flex animate-[fadeUp_0.5s_ease-out_both] gap-3"
                                >
                                    {index !== activities.length - 1 && (
                                        <div className="absolute left-5 top-11 h-8 w-px bg-slate-200" />
                                    )}

                                    <div
                                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ${activity.color}`}
                                    >
                                        <Icon size={18} />
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-semibold text-slate-900">
                                            {activity.title}
                                        </p>

                                        <p className="mt-0.5 text-xs text-slate-500">
                                            {activity.description}
                                        </p>

                                        <p className="mt-1.5 flex items-center gap-1 text-xs text-slate-400">
                                            <Clock3 size={12} />
                                            {activity.time}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <button
                        onClick={() =>
                            notify("You're viewing the latest activity.")
                        }
                        className="mt-6 w-full rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 transition hover:border-slate-900 hover:bg-slate-900 hover:text-white"
                    >
                        View All Activity
                    </button>
                </div>
            </section>

            {/* Add Project Modal */}
            {showModal && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setShowModal(false);
                        }
                    }}
                >
                    <div className="w-full max-w-md animate-[fadeUp_0.25s_ease-out] rounded-2xl bg-white p-6 shadow-2xl ring-1 ring-slate-900/5">
                        <div className="mb-6 flex items-center justify-between">
                            <div>
                                <h2 className="bt-display text-xl font-bold text-slate-900">
                                    Create New Project
                                </h2>

                                <p className="mt-1 text-sm text-slate-500">
                                    Add a project to your dashboard
                                </p>
                            </div>

                            <button
                                onClick={() => setShowModal(false)}
                                aria-label="Close"
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form
                            onSubmit={handleAddProject}
                            className="space-y-4"
                        >
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Project Name
                                </label>

                                <input
                                    required
                                    value={projectName}
                                    onChange={(event) =>
                                        setProjectName(event.target.value)
                                    }
                                    placeholder="Enter project name"
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Location
                                </label>

                                <input
                                    required
                                    value={projectLocation}
                                    onChange={(event) =>
                                        setProjectLocation(event.target.value)
                                    }
                                    placeholder="Enter project location"
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Project Status
                                </label>

                                <select
                                    value={newProjectStatus}
                                    onChange={(event) =>
                                        setNewProjectStatus(
                                            event.target.value as ProjectStatus
                                        )
                                    }
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                                >
                                    <option>In Progress</option>
                                    <option>Completed</option>
                                    <option>Delayed</option>
                                </select>
                            </div>

                            <div className="flex gap-3 pt-3">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="flex-1 rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-900/20 transition hover:bg-slate-800 active:scale-[0.98]"
                                >
                                    Create Project
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Toast */}
            {toast && (
                <div className="fixed bottom-5 right-5 z-[110] flex max-w-[calc(100vw-2rem)] animate-[fadeUp_0.25s_ease-out] items-center gap-3 rounded-xl bg-slate-900 px-5 py-4 text-sm font-medium text-white shadow-2xl ring-1 ring-white/10">
                    <CheckCircle2
                        size={19}
                        className="shrink-0 text-emerald-400"
                    />
                    {toast}
                </div>
            )}

            {/* Footer */}
            <footer className="flex flex-col justify-between gap-2 border-t border-slate-200 pt-5 text-xs text-slate-400 sm:flex-row sm:items-center">
                <p>© 2026 BuildTrack AI. All rights reserved.</p>

                <p className="flex items-center gap-1.5">
                    <HardHat size={14} />
                    Built for smarter construction management
                </p>
            </footer>
        </div>
    );
}
