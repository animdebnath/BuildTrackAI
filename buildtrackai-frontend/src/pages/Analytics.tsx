
import { useMemo, useState } from "react";
import {
    BarChart3, TrendingUp, Wallet, FolderKanban,
    ClipboardList, Package, AlertTriangle, CheckCircle2,
    Clock3, ArrowUpRight, ArrowDownRight, Activity,
    CalendarDays, RefreshCw
} from "lucide-react";

type Project = {
    id: number;
    name: string;
    status: string;
    progress: number;
    budget: number;
    spent: number;
};

type Expense = {
    id: string | number;
    projectId: number | null;
    amount: number;
    date?: string;
    expenseDate?: string;
    status: string;
    category: string;
};

type Material = {
    id: string;
    name: string;
    category: string;
    quantity: number;
    unitPrice: number;
    projectId: number | null;
};

type SiteIssue = {
    id: string | number;
    projectId: number | null;
    title: string;
    priority: string;
    status: string;
};

type GenericRecord = Record<string, unknown>;

const readStorage = <T,>(key: string, fallback: T): T => {
    try {
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) as T : fallback;
    } catch {
        return fallback;
    }
};

const money = (value: number) =>
    new Intl.NumberFormat("en-BD", {
        style: "currency",
        currency: "BDT",
        maximumFractionDigits: 0,
    }).format(Number.isFinite(value) ? value : 0);

const number = (value: unknown) => {
    const result = Number(value);
    return Number.isFinite(result) ? result : 0;
};

const getMonthLabel = (date: Date) =>
    date.toLocaleDateString("en-US", { month: "short" });



function StatCard({
    title, value, subtitle, icon: Icon, color, trend,
}: {
    title: string;
    value: string;
    subtitle: string;
    icon: typeof BarChart3;
    color: string;
    trend?: "up" | "down";
}) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-sm font-medium text-slate-500">{title}</p>
                    <h3 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
                        {value}
                    </h3>
                    <p className="mt-2 flex items-center gap-1 text-xs text-slate-500">
                        {trend === "up" && <ArrowUpRight size={14} className="text-emerald-600" />}
                        {trend === "down" && <ArrowDownRight size={14} className="text-rose-600" />}
                        {subtitle}
                    </p>
                </div>
                <div className={`rounded-xl p-3 ${color}`}>
                    <Icon size={21} />
                </div>
            </div>
        </div>
    );
}

function Section({
    title, subtitle, children, action,
}: {
    title: string;
    subtitle: string;
    children: React.ReactNode;
    action?: React.ReactNode;
}) {
    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h2 className="text-base font-bold text-slate-900">{title}</h2>
                    <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
                </div>
                {action}
            </div>
            {children}
        </section>
    );
}

export default function Analytics() {
    const [refreshKey, setRefreshKey] = useState(0);
    const [selectedProject, setSelectedProject] = useState("all");
    const allProjects = readStorage<Project[]>("buildtrackai_projects", []);
    const data = useMemo(() => {
        void refreshKey;

        const projects = allProjects;
        const expenses = readStorage<Expense[]>("buildtrackai_expenses", []);
        const materials = readStorage<Material[]>("buildtrackai_materials", []);
        const issues = readStorage<SiteIssue[]>("buildtrackai_site_issues", []);
        const tasks = readStorage<GenericRecord[]>("buildtrackai_tasks", []);

        const filteredExpenses = expenses.filter(expense =>
            selectedProject === "all" ||
            String(expense.projectId) === selectedProject
        );

        const filteredMaterials = materials.filter(material =>
            selectedProject === "all" ||
            String(material.projectId) === selectedProject
        );

        const filteredIssues = issues.filter(issue =>
            selectedProject === "all" ||
            String(issue.projectId) === selectedProject
        );

        const filteredTasks = tasks.filter(task =>
            selectedProject === "all" ||
            String(task.projectId) === selectedProject
        );

        const filteredProjects = projects.filter(project =>
            selectedProject === "all" ||
            String(project.id) === selectedProject
        );

        const totalBudget = filteredProjects.reduce(
            (sum, project) => sum + number(project.budget), 0
        );

        const totalSpent = filteredExpenses.reduce(
            (sum, expense) => sum + number(expense.amount), 0
        );

        const paidExpenses = filteredExpenses
            .filter(expense => expense.status?.toLowerCase() === "paid")
            .reduce((sum, expense) => sum + number(expense.amount), 0);

        const pendingExpenses = filteredExpenses
            .filter(expense => expense.status?.toLowerCase() === "pending")
            .reduce((sum, expense) => sum + number(expense.amount), 0);

        const completedProjects = filteredProjects.filter(
            project => project.status?.toLowerCase() === "completed"
        ).length;

        const averageProgress = filteredProjects.length
            ? filteredProjects.reduce(
                (sum, project) => sum + number(project.progress), 0
            ) / filteredProjects.length
            : 0;

        const completedTasks = filteredTasks.filter(task =>
            ["completed", "done", "finished"].includes(
                String(task.status ?? "").toLowerCase()
            )
        ).length;

        const openIssues = filteredIssues.filter(issue =>
            issue.status?.toLowerCase() !== "resolved"
        ).length;

        const criticalIssues = filteredIssues.filter(issue =>
            ["critical", "high"].includes(issue.priority?.toLowerCase() ?? "") &&
            issue.status?.toLowerCase() !== "resolved"
        ).length;

        const totalMaterialValue = filteredMaterials.reduce(
            (sum, material) =>
                sum + number(material.quantity) * number(material.unitPrice),
            0
        );

        const monthlyExpenses = Array.from({ length: 6 }, (_, index) => {
            const date = new Date();
            date.setDate(1);
            date.setMonth(date.getMonth() - (5 - index));

            const month = date.getMonth();
            const year = date.getFullYear();

            const amount = filteredExpenses
                .filter(expense => {
                    const rawDate = expense.expenseDate ?? expense.date;
                    if (!rawDate) return false;

                    const expenseDate = new Date(rawDate);
                    return !Number.isNaN(expenseDate.getTime()) &&
                        expenseDate.getMonth() === month &&
                        expenseDate.getFullYear() === year;
                })
                .reduce((sum, expense) => sum + number(expense.amount), 0);

            return {
                label: getMonthLabel(date),
                amount,
            };
        });

        const categoryTotals = filteredExpenses.reduce<Record<string, number>>(
            (result, expense) => {
                const category = expense.category || "Other";
                result[category] = (result[category] || 0) + number(expense.amount);
                return result;
            }, {}
        );

        const topCategories = Object.entries(categoryTotals)
            .map(([name, amount]) => ({ name, amount }))
            .sort((a, b) => b.amount - a.amount)
            .slice(0, 5);

        const projectPerformance = filteredProjects.map(project => ({
            ...project,
            progress: Math.max(0, Math.min(100, number(project.progress))),
            budget: number(project.budget),
            spent: number(project.spent),
        }));

        const lowStock = filteredMaterials.filter(
            material => number(material.quantity) <= 0
        ).length;

        return {
            projects: filteredProjects,
            expenses: filteredExpenses,
            materials: filteredMaterials,
            issues: filteredIssues,
            tasks: filteredTasks,
            totalBudget,
            totalSpent,
            paidExpenses,
            pendingExpenses,
            completedProjects,
            averageProgress,
            completedTasks,
            openIssues,
            criticalIssues,
            totalMaterialValue,
            monthlyExpenses,
            topCategories,
            projectPerformance,
            lowStock,
        };
    }, [refreshKey, selectedProject, allProjects.length]);

    const maxMonthlyExpense = Math.max(
        ...data.monthlyExpenses.map(item => item.amount),
        1
    );

    const maxCategoryExpense = Math.max(
        ...data.topCategories.map(item => item.amount),
        1
    );

    const budgetUsage = data.totalBudget > 0
        ? Math.min(100, (data.totalSpent / data.totalBudget) * 100)
        : 0;

    return (
        <div className="w-full min-w-0 space-y-6 pb-8">
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <div className="flex items-center gap-2">
                        <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
                            <BarChart3 size={23} />
                        </div>
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                            Analytics
                        </h1>
                    </div>
                    <p className="mt-2 text-sm text-slate-500">
                        Monitor project performance, expenses and site operations.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <select
                        value={selectedProject}
                        onChange={e => setSelectedProject(e.target.value)}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-indigo-500"
                    >
                        <option value="all">All Projects</option>
                        {allProjects.map(project => (
                            <option key={project.id} value={String(project.id)}>
                                {project.name}
                            </option>
                        ))}
                    </select>

                    <button
                        onClick={() => setRefreshKey(value => value + 1)}
                        className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                        <RefreshCw size={15} />
                        Refresh
                    </button>
                </div>
            </div>

            {/* Main statistics */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Total Projects"
                    value={String(data.projects.length)}
                    subtitle={`${data.completedProjects} completed`}
                    icon={FolderKanban}
                    color="bg-blue-50 text-blue-600"
                />
                <StatCard
                    title="Total Expenses"
                    value={money(data.totalSpent)}
                    subtitle={`${money(data.paidExpenses)} paid`}
                    icon={Wallet}
                    color="bg-emerald-50 text-emerald-600"
                />
                <StatCard
                    title="Average Progress"
                    value={`${data.averageProgress.toFixed(1)}%`}
                    subtitle="Across selected projects"
                    icon={TrendingUp}
                    color="bg-violet-50 text-violet-600"
                />
                <StatCard
                    title="Open Site Issues"
                    value={String(data.openIssues)}
                    subtitle={`${data.criticalIssues} high / critical`}
                    icon={AlertTriangle}
                    color="bg-amber-50 text-amber-600"
                />
            </div>

            {/* Budget overview and monthly chart */}
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                <Section
                    title="Budget Overview"
                    subtitle="Project budget compared with recorded expenses"
                >
                    <div className="mb-5 flex items-end justify-between gap-3">
                        <div>
                            <p className="text-sm text-slate-500">Total Budget</p>
                            <p className="mt-1 text-2xl font-bold text-slate-900">
                                {money(data.totalBudget)}
                            </p>
                        </div>
                        <div className="text-right">
                            <p className="text-sm text-slate-500">Total Expenses</p>
                            <p className="mt-1 text-xl font-bold text-indigo-600">
                                {money(data.totalSpent)}
                            </p>
                        </div>
                    </div>

                    <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                        <div
                            className={`h-full rounded-full transition-all duration-700 ${budgetUsage > 90 ? "bg-rose-500" : "bg-indigo-600"
                                }`}
                            style={{ width: `${budgetUsage}%` }}
                        />
                    </div>

                    <div className="mt-2 flex justify-between text-xs text-slate-500">
                        <span>{budgetUsage.toFixed(1)}% budget used</span>
                        <span>{money(Math.max(0, data.totalBudget - data.totalSpent))} remaining</span>
                    </div>

                    <div className="mt-7 grid grid-cols-2 gap-3">
                        <div className="rounded-xl bg-emerald-50 p-4">
                            <p className="text-xs font-medium text-emerald-700">Paid Expenses</p>
                            <p className="mt-2 text-lg font-bold text-emerald-800">
                                {money(data.paidExpenses)}
                            </p>
                        </div>
                        <div className="rounded-xl bg-amber-50 p-4">
                            <p className="text-xs font-medium text-amber-700">Pending Expenses</p>
                            <p className="mt-2 text-lg font-bold text-amber-800">
                                {money(data.pendingExpenses)}
                            </p>
                        </div>
                    </div>
                </Section>

                <Section
                    title="Monthly Expense Trend"
                    subtitle="Recorded expenses over the last six months"
                >
                    <div className="flex h-52 items-end justify-around gap-3 border-b border-slate-100 pb-2">
                        {data.monthlyExpenses.map(item => {
                            const height = item.amount > 0
                                ? Math.max(5, (item.amount / maxMonthlyExpense) * 100)
                                : 3;

                            return (
                                <div
                                    key={item.label}
                                    className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                                >
                                    <span className="text-center text-[10px] font-semibold text-slate-500 sm:text-xs">
                                        {item.amount > 0
                                            ? money(item.amount)
                                            : "—"}
                                    </span>
                                    <div className="flex h-32 w-full items-end justify-center">
                                        <div
                                            title={`${item.label}: ${money(item.amount)}`}
                                            className="w-full max-w-12 rounded-t-lg bg-indigo-500 transition-all duration-500 hover:bg-indigo-700"
                                            style={{ height: `${height}%` }}
                                        />
                                    </div>
                                    <span className="text-xs font-medium text-slate-500">
                                        {item.label}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </Section>
            </div>

            {/* Project performance */}
            <Section
                title="Project Performance"
                subtitle="Progress and budget utilization for each project"
            >
                {data.projectPerformance.length === 0 ? (
                    <EmptyState message="No project data available yet." />
                ) : (
                    <div className="space-y-5">
                        {data.projectPerformance.map(project => {
                            const spentPercent = project.budget > 0
                                ? Math.min(100, (project.spent / project.budget) * 100)
                                : 0;

                            return (
                                <div key={project.id}>
                                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                                        <div>
                                            <p className="text-sm font-semibold text-slate-800">
                                                {project.name}
                                            </p>
                                            <p className="mt-0.5 text-xs text-slate-500">
                                                {project.status}
                                            </p>
                                        </div>
                                        <span className="text-sm font-bold text-indigo-600">
                                            {project.progress.toFixed(0)}%
                                        </span>
                                    </div>

                                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                                        <div
                                            className="h-full rounded-full bg-indigo-500 transition-all duration-700"
                                            style={{ width: `${project.progress}%` }}
                                        />
                                    </div>

                                    <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-slate-500">
                                        <span>Budget used: {spentPercent.toFixed(1)}%</span>
                                        <span>
                                            {money(project.spent)} / {money(project.budget)}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </Section>

            {/* Expense category and operations */}
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                <Section
                    title="Expense by Category"
                    subtitle="Where project expenses are being allocated"
                >
                    {data.topCategories.length === 0 ? (
                        <EmptyState message="No expense records available yet." />
                    ) : (
                        <div className="space-y-5">
                            {data.topCategories.map(category => (
                                <div key={category.name}>
                                    <div className="mb-2 flex justify-between gap-3 text-sm">
                                        <span className="font-medium text-slate-700">
                                            {category.name}
                                        </span>
                                        <span className="font-semibold text-slate-900">
                                            {money(category.amount)}
                                        </span>
                                    </div>
                                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                                        <div
                                            className="h-full rounded-full bg-violet-500"
                                            style={{
                                                width: `${(category.amount / maxCategoryExpense) * 100}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </Section>

                <Section
                    title="Operational Summary"
                    subtitle="Current activity across construction operations"
                >
                    <div className="grid grid-cols-2 gap-3">
                        <SummaryTile
                            icon={ClipboardList}
                            label="Total Tasks"
                            value={String(data.tasks.length)}
                            color="bg-blue-50 text-blue-600"
                        />
                        <SummaryTile
                            icon={CheckCircle2}
                            label="Completed Tasks"
                            value={String(data.completedTasks)}
                            color="bg-emerald-50 text-emerald-600"
                        />
                        <SummaryTile
                            icon={Package}
                            label="Material Items"
                            value={String(data.materials.length)}
                            color="bg-violet-50 text-violet-600"
                        />
                        <SummaryTile
                            icon={AlertTriangle}
                            label="Low / Out of Stock"
                            value={String(data.lowStock)}
                            color="bg-amber-50 text-amber-600"
                        />
                        <SummaryTile
                            icon={Activity}
                            label="Total Site Issues"
                            value={String(data.issues.length)}
                            color="bg-rose-50 text-rose-600"
                        />
                        <SummaryTile
                            icon={Clock3}
                            label="Open Issues"
                            value={String(data.openIssues)}
                            color="bg-orange-50 text-orange-600"
                        />
                    </div>
                </Section>
            </div>

            {/* Materials overview */}
            <Section
                title="Material Inventory Overview"
                subtitle="Current inventory value and stock quantities"
            >
                <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-xl bg-slate-50 p-4">
                        <p className="text-xs font-medium text-slate-500">Inventory Items</p>
                        <p className="mt-2 text-xl font-bold text-slate-900">
                            {data.materials.length}
                        </p>
                    </div>
                    <div className="rounded-xl bg-blue-50 p-4">
                        <p className="text-xs font-medium text-blue-600">Total Quantity</p>
                        <p className="mt-2 text-xl font-bold text-blue-900">
                            {data.materials.reduce(
                                (sum, material) => sum + number(material.quantity), 0
                            ).toLocaleString()}
                        </p>
                    </div>
                    <div className="rounded-xl bg-violet-50 p-4">
                        <p className="text-xs font-medium text-violet-600">Inventory Value</p>
                        <p className="mt-2 text-xl font-bold text-violet-900">
                            {money(data.totalMaterialValue)}
                        </p>
                    </div>
                </div>

                {data.materials.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[500px] text-left text-sm">
                            <thead>
                                <tr className="border-b border-slate-100 text-xs uppercase text-slate-400">
                                    <th className="pb-3 font-semibold">Material</th>
                                    <th className="pb-3 font-semibold">Category</th>
                                    <th className="pb-3 text-right font-semibold">Quantity</th>
                                    <th className="pb-3 text-right font-semibold">Value</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.materials.slice(0, 6).map(material => (
                                    <tr key={material.id} className="border-b border-slate-50 last:border-0">
                                        <td className="py-3 font-semibold text-slate-700">
                                            {material.name}
                                        </td>
                                        <td className="py-3 text-slate-500">
                                            {material.category}
                                        </td>
                                        <td className="py-3 text-right text-slate-600">
                                            {number(material.quantity).toLocaleString()}
                                        </td>
                                        <td className="py-3 text-right font-medium text-slate-700">
                                            {money(number(material.quantity) * number(material.unitPrice))}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <EmptyState message="No material inventory records available yet." />
                )}
            </Section>

            <div className="flex items-center gap-2 rounded-xl border border-blue-100 bg-blue-50 p-4 text-xs leading-relaxed text-blue-800">
                <CalendarDays size={17} className="shrink-0" />
                <p>
                    Analytics are calculated from the data saved in this browser.
                    The dashboard will use live shared data after backend integration.
                </p>
            </div>
        </div>
    );
}

function SummaryTile({
    icon: Icon, label, value, color,
}: {
    icon: typeof BarChart3;
    label: string;
    value: string;
    color: string;
}) {
    return (
        <div className="rounded-xl border border-slate-100 p-4">
            <div className={`mb-3 flex h-9 w-9 items-center justify-center rounded-lg ${color}`}>
                <Icon size={18} />
            </div>
            <p className="text-xs text-slate-500">{label}</p>
            <p className="mt-1 text-xl font-bold text-slate-900">{value}</p>
        </div>
    );
}

function EmptyState({ message }: { message: string }) {
    return (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-10 text-center">
            <BarChart3 size={28} className="mb-3 text-slate-300" />
            <p className="text-sm text-slate-500">{message}</p>
        </div>
    );
}
