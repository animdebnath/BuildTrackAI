
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
    Plus, Search, Wallet, TrendingDown, Clock, Receipt,
    Pencil, Trash2, X, Filter, ChevronDown, CheckCircle2,
     Building2, DollarSign,
     ShoppingBag
} from "lucide-react";

type ExpenseStatus = "Paid" | "Pending" | "Overdue";

type Expense = {
    id: string;
    expenseCode: string;
    title: string;
    category: string;
    projectId: number | null;
    projectName: string;
    vendor: string;
    amount: number;
    expenseDate: string;
    paymentMethod: string;
    status: ExpenseStatus;
    description: string;
};

type Project = {
    id: number;
    name: string;
};

const STORAGE_KEY = "buildtrackai_expenses";
const PROJECT_KEY = "buildtrackai_projects";

const categories = [
    "Materials",
    "Labor",
    "Equipment",
    "Transportation",
    "Utilities",
    "Maintenance",
    "Office Supplies",
    "Other",
];

const paymentMethods = [
    "Cash",
    "Bank Transfer",
    "Mobile Banking",
    "Cheque",
    "Card",
];

const statuses: ExpenseStatus[] = ["Paid", "Pending", "Overdue"];

const emptyForm = {
    title: "",
    category: "Materials",
    projectId: "",
    vendor: "",
    amount: "",
    expenseDate: new Date().toISOString().slice(0, 10),
    paymentMethod: "Bank Transfer",
    status: "Pending" as ExpenseStatus,
    description: "",
};

const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100";

const statusStyles: Record<ExpenseStatus, string> = {
    Paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Pending: "bg-amber-50 text-amber-700 border-amber-200",
    Overdue: "bg-red-50 text-red-700 border-red-200",
};

function readProjects(): Project[] {
    try {
        const data = localStorage.getItem(PROJECT_KEY);
        if (!data) return [];
        const parsed = JSON.parse(data);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function readExpenses(): Expense[] {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        if (!data) return [];
        const parsed = JSON.parse(data);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function formatCurrency(amount: number) {
    return new Intl.NumberFormat("en-BD", {
        style: "currency",
        currency: "BDT",
        maximumFractionDigits: 0,
    }).format(amount);
}

export default function Expenses() {
    const [projects] = useState<Project[]>(readProjects);
    const [expenses, setExpenses] = useState<Expense[]>(readExpenses);

    const [search, setSearch] = useState("");
    const [projectFilter, setProjectFilter] = useState("all");
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");

    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [toast, setToast] = useState("");
    const [form, setForm] = useState(emptyForm);

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
    }, [expenses]);

    const filteredExpenses = useMemo(() => {
        return expenses.filter(expense => {
            const term = search.toLowerCase();

            const matchesSearch =
                expense.title.toLowerCase().includes(term) ||
                expense.expenseCode.toLowerCase().includes(term) ||
                expense.vendor.toLowerCase().includes(term) ||
                expense.projectName.toLowerCase().includes(term);

            const matchesProject =
                projectFilter === "all" ||
                (projectFilter === "unassigned"
                    ? expense.projectId === null
                    : expense.projectId?.toString() === projectFilter);

            const matchesCategory =
                categoryFilter === "all" || expense.category === categoryFilter;

            const matchesStatus =
                statusFilter === "all" || expense.status === statusFilter;

            return matchesSearch && matchesProject &&
                matchesCategory && matchesStatus;
        }).sort((a, b) =>
            new Date(b.expenseDate).getTime() -
            new Date(a.expenseDate).getTime()
        );
    }, [expenses, search, projectFilter, categoryFilter, statusFilter]);

    const totalAmount = expenses.reduce((sum, item) => sum + item.amount, 0);

    const paidAmount = expenses
        .filter(item => item.status === "Paid")
        .reduce((sum, item) => sum + item.amount, 0);

    const pendingAmount = expenses
        .filter(item => item.status === "Pending" || item.status === "Overdue")
        .reduce((sum, item) => sum + item.amount, 0);

    const overdueCount = expenses.filter(
        item => item.status === "Overdue"
    ).length;

    function notify(message: string) {
        setToast(message);
        window.setTimeout(() => setToast(""), 2800);
    }

    function openCreate() {
        setEditingId(null);
        setForm({
            ...emptyForm,
            projectId: projects[0] ? String(projects[0].id) : "",
        });
        setShowModal(true);
    }

    function openEdit(expense: Expense) {
        setEditingId(expense.id);
        setForm({
            title: expense.title,
            category: expense.category,
            projectId: expense.projectId?.toString() || "",
            vendor: expense.vendor,
            amount: String(expense.amount),
            expenseDate: expense.expenseDate,
            paymentMethod: expense.paymentMethod,
            status: expense.status,
            description: expense.description,
        });
        setShowModal(true);
    }

    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        const amount = Number(form.amount);

        if (!Number.isFinite(amount) || amount <= 0) {
            notify("Please enter a valid expense amount.");
            return;
        }

        const projectId = form.projectId
            ? Number(form.projectId)
            : null;

        const selectedProject = projects.find(
            project => project.id === projectId
        );

        if (projectId !== null && !selectedProject) {
            notify("Please select a valid project.");
            return;
        }

        const expense: Expense = {
            id: editingId || `expense-${Date.now()}`,
            expenseCode: editingId
                ? expenses.find(item => item.id === editingId)?.expenseCode ||
                `EXP-${Date.now()}`
                : `EXP-${String(Date.now()).slice(-6)}`,
            title: form.title.trim(),
            category: form.category,
            projectId,
            projectName: selectedProject?.name || "Unassigned",
            vendor: form.vendor.trim(),
            amount,
            expenseDate: form.expenseDate,
            paymentMethod: form.paymentMethod,
            status: form.status,
            description: form.description.trim(),
        };

        if (editingId) {
            setExpenses(prev =>
                prev.map(item => item.id === editingId ? expense : item)
            );
            notify("Expense updated successfully.");
        } else {
            setExpenses(prev => [expense, ...prev]);
            notify("Expense added successfully.");
        }

        setShowModal(false);
        setEditingId(null);
        setForm(emptyForm);
    }

    function handleDelete() {
        if (!deleteId) return;

        setExpenses(prev => prev.filter(item => item.id !== deleteId));
        setDeleteId(null);
        notify("Expense deleted successfully.");
    }

    function updateStatus(expense: Expense, status: ExpenseStatus) {
        setExpenses(prev =>
            prev.map(item =>
                item.id === expense.id ? { ...item, status } : item
            )
        );
        notify(`Payment status changed to ${status}.`);
    }

    return (
        <div className="w-full min-w-0 space-y-6 sm:space-y-8 animate-[fadeUp_.4s_ease-out]">

            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
                        <Wallet size={15} />
                        <span>Finance</span>
                        <span>/</span>
                        <span className="text-blue-600 font-medium">Expenses</span>
                    </div>

                    <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
                        Expense Management
                    </h1>

                    <p className="text-sm text-slate-500 mt-1">
                        Track project expenses, payments and financial records.
                    </p>
                </div>

                <button
                    onClick={openCreate}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition"
                >
                    <Plus size={18} />
                    Add Expense
                </button>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <StatCard
                    title="Total Expenses"
                    value={formatCurrency(totalAmount)}
                    subtitle={`${expenses.length} expense records`}
                    icon={<Wallet size={21} />}
                    color="blue"
                />

                <StatCard
                    title="Paid Amount"
                    value={formatCurrency(paidAmount)}
                    subtitle="Successfully paid expenses"
                    icon={<CheckCircle2 size={21} />}
                    color="green"
                />

                <StatCard
                    title="Pending Amount"
                    value={formatCurrency(pendingAmount)}
                    subtitle="Awaiting payment"
                    icon={<Clock size={21} />}
                    color="amber"
                />

                <StatCard
                    title="Overdue Payments"
                    value={overdueCount}
                    subtitle="Expenses marked overdue"
                    icon={<TrendingDown size={21} />}
                    color="red"
                />
            </div>

            {/* Expense overview */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                    <div className="flex items-center justify-between mb-5">
                        <div>
                            <h2 className="font-bold text-slate-900">
                                Payment Overview
                            </h2>
                            <p className="text-xs text-slate-500 mt-1">
                                Current payment distribution
                            </p>
                        </div>
                        <Receipt size={21} className="text-slate-300" />
                    </div>

                    <div className="space-y-5">
                        <PaymentBar
                            label="Paid"
                            amount={paidAmount}
                            total={totalAmount}
                            color="bg-emerald-500"
                        />
                        <PaymentBar
                            label="Pending"
                            amount={expenses
                                .filter(e => e.status === "Pending")
                                .reduce((sum, e) => sum + e.amount, 0)}
                            total={totalAmount}
                            color="bg-amber-400"
                        />
                        <PaymentBar
                            label="Overdue"
                            amount={expenses
                                .filter(e => e.status === "Overdue")
                                .reduce((sum, e) => sum + e.amount, 0)}
                            total={totalAmount}
                            color="bg-red-500"
                        />
                    </div>
                </div>

                <div className="bg-slate-900 rounded-2xl p-5 text-white shadow-sm">
                    <div className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center mb-4">
                        <DollarSign size={22} className="text-blue-300" />
                    </div>
                    <p className="text-sm text-slate-300">Total Recorded Spending</p>
                    <h2 className="text-2xl sm:text-3xl font-bold mt-2">
                        {formatCurrency(totalAmount)}
                    </h2>
                    <p className="text-xs text-slate-400 mt-3">
                        Combined value of all recorded project expenses.
                    </p>
                    <div className="mt-5 pt-4 border-t border-white/10 flex justify-between text-xs">
                        <span className="text-slate-400">Expense Records</span>
                        <span className="font-semibold">{expenses.length}</span>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                <div className="flex flex-col xl:flex-row gap-3">
                    <div className="relative flex-1">
                        <Search
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            size={18}
                        />
                        <input
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Search expense, vendor or project..."
                            className={`${inputClass} pl-10 bg-slate-50`}
                        />
                    </div>

                    <FilterSelect
                        value={projectFilter}
                        onChange={setProjectFilter}
                        options={[
                            { value: "all", label: "All Projects" },
                            { value: "unassigned", label: "Unassigned" },
                            ...projects.map(project => ({
                                value: String(project.id),
                                label: project.name,
                            })),
                        ]}
                    />

                    <FilterSelect
                        value={categoryFilter}
                        onChange={setCategoryFilter}
                        options={[
                            { value: "all", label: "All Categories" },
                            ...categories.map(category => ({
                                value: category,
                                label: category,
                            })),
                        ]}
                    />

                    <FilterSelect
                        value={statusFilter}
                        onChange={setStatusFilter}
                        options={[
                            { value: "all", label: "All Status" },
                            ...statuses.map(status => ({
                                value: status,
                                label: status,
                            })),
                        ]}
                    />
                </div>
            </div>

            {/* Expense records */}
            <div>
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">
                            Expense Records
                        </h2>
                        <p className="text-sm text-slate-500 mt-1">
                            {filteredExpenses.length} records found
                        </p>
                    </div>
                </div>

                {filteredExpenses.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
                        <Receipt className="mx-auto text-slate-300" size={42} />
                        <h3 className="mt-4 font-semibold text-slate-800">
                            No expenses found
                        </h3>
                        <p className="mt-1 text-sm text-slate-500">
                            Add an expense or change your filters.
                        </p>
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[900px] text-left">
                                <thead className="bg-slate-50 border-b border-slate-200">
                                    <tr>
                                        <th className="px-5 py-4 text-xs font-semibold text-slate-500">EXPENSE</th>
                                        <th className="px-5 py-4 text-xs font-semibold text-slate-500">PROJECT</th>
                                        <th className="px-5 py-4 text-xs font-semibold text-slate-500">CATEGORY</th>
                                        <th className="px-5 py-4 text-xs font-semibold text-slate-500">DATE</th>
                                        <th className="px-5 py-4 text-xs font-semibold text-slate-500">AMOUNT</th>
                                        <th className="px-5 py-4 text-xs font-semibold text-slate-500">STATUS</th>
                                        <th className="px-5 py-4 text-xs font-semibold text-slate-500">ACTIONS</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">
                                    {filteredExpenses.map(expense => (
                                        <tr key={expense.id} className="hover:bg-slate-50/70 transition">
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                                                        <ShoppingBag size={18} />
                                                    </div>
                                                    <div>
                                                        <p className="font-semibold text-sm text-slate-900">
                                                            {expense.title}
                                                        </p>
                                                        <p className="text-xs text-slate-400 mt-1">
                                                            {expense.expenseCode} · {expense.vendor || "No vendor"}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-2 text-sm text-slate-600">
                                                    <Building2 size={15} className="text-slate-400 shrink-0" />
                                                    <span className="max-w-40 truncate">
                                                        {expense.projectName}
                                                    </span>
                                                </div>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className="text-xs font-medium text-slate-600 bg-slate-100 rounded-lg px-3 py-1.5">
                                                    {expense.category}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4 text-sm text-slate-500">
                                                {new Date(expense.expenseDate + "T00:00:00").toLocaleDateString("en-GB")}
                                            </td>

                                            <td className="px-5 py-4">
                                                <p className="font-bold text-sm text-slate-900">
                                                    {formatCurrency(expense.amount)}
                                                </p>
                                                <p className="text-xs text-slate-400 mt-1">
                                                    {expense.paymentMethod}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4">
                                                <select
                                                    value={expense.status}
                                                    onChange={e => updateStatus(
                                                        expense,
                                                        e.target.value as ExpenseStatus
                                                    )}
                                                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold outline-none ${statusStyles[expense.status]}`}
                                                >
                                                    {statuses.map(status => (
                                                        <option key={status} value={status}>
                                                            {status}
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex gap-1">
                                                    <button
                                                        onClick={() => openEdit(expense)}
                                                        className="p-2 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition"
                                                        title="Edit expense"
                                                    >
                                                        <Pencil size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => setDeleteId(expense.id)}
                                                        className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition"
                                                        title="Delete expense"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            {/* Create/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 sm:p-5 backdrop-blur-sm">
                    <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-white rounded-2xl shadow-2xl">
                        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">
                                    {editingId ? "Edit Expense" : "Add New Expense"}
                                </h2>
                                <p className="text-xs text-slate-500 mt-1">
                                    Record project expenditure information.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowModal(false)}
                                className="p-2 rounded-lg hover:bg-slate-100 text-slate-500"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-5 space-y-5">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <FormField label="Expense Title" required>
                                    <input
                                        required
                                        value={form.title}
                                        onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                                        placeholder="e.g. Cement Purchase"
                                        className={inputClass}
                                    />
                                </FormField>

                                <FormField label="Category" required>
                                    <select
                                        value={form.category}
                                        onChange={e => setForm(p => ({ ...p, category: e.target.value }))}
                                        className={inputClass}
                                    >
                                        {categories.map(category => (
                                            <option key={category}>{category}</option>
                                        ))}
                                    </select>
                                </FormField>

                                <FormField label="Project">
                                    <select
                                        value={form.projectId}
                                        onChange={e => setForm(p => ({ ...p, projectId: e.target.value }))}
                                        className={inputClass}
                                    >
                                        <option value="">No project assigned</option>
                                        {projects.map(project => (
                                            <option key={project.id} value={project.id}>
                                                {project.name}
                                            </option>
                                        ))}
                                    </select>
                                </FormField>

                                <FormField label="Vendor / Supplier">
                                    <input
                                        value={form.vendor}
                                        onChange={e => setForm(p => ({ ...p, vendor: e.target.value }))}
                                        placeholder="Vendor or supplier name"
                                        className={inputClass}
                                    />
                                </FormField>

                                <FormField label="Amount (BDT)" required>
                                    <input
                                        required
                                        type="number"
                                        min="1"
                                        step="0.01"
                                        value={form.amount}
                                        onChange={e => setForm(p => ({ ...p, amount: e.target.value }))}
                                        placeholder="Enter amount"
                                        className={inputClass}
                                    />
                                </FormField>

                                <FormField label="Expense Date" required>
                                    <input
                                        required
                                        type="date"
                                        value={form.expenseDate}
                                        onChange={e => setForm(p => ({ ...p, expenseDate: e.target.value }))}
                                        className={inputClass}
                                    />
                                </FormField>

                                <FormField label="Payment Method" required>
                                    <select
                                        value={form.paymentMethod}
                                        onChange={e => setForm(p => ({ ...p, paymentMethod: e.target.value }))}
                                        className={inputClass}
                                    >
                                        {paymentMethods.map(method => (
                                            <option key={method}>{method}</option>
                                        ))}
                                    </select>
                                </FormField>

                                <FormField label="Payment Status" required>
                                    <select
                                        value={form.status}
                                        onChange={e => setForm(p => ({ ...p, status: e.target.value as ExpenseStatus }))}
                                        className={inputClass}
                                    >
                                        {statuses.map(status => (
                                            <option key={status}>{status}</option>
                                        ))}
                                    </select>
                                </FormField>
                            </div>

                            <FormField label="Description">
                                <textarea
                                    rows={3}
                                    value={form.description}
                                    onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                                    placeholder="Additional expense details..."
                                    className={inputClass}
                                />
                            </FormField>

                            <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 border-t border-slate-100 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-5 py-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-6 py-3 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 shadow-lg shadow-blue-600/20"
                                >
                                    {editingId ? "Save Changes" : "Add Expense"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation */}
            {deleteId && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-sm bg-white rounded-2xl p-6 shadow-2xl">
                        <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mb-4">
                            <Trash2 size={22} />
                        </div>
                        <h3 className="text-lg font-bold text-slate-900">
                            Delete Expense?
                        </h3>
                        <p className="text-sm text-slate-500 mt-2">
                            This expense record will be permanently removed.
                        </p>
                        <div className="flex justify-end gap-3 mt-6">
                            <button
                                onClick={() => setDeleteId(null)}
                                className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDelete}
                                className="px-4 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Toast */}
            {toast && (
                <div className="fixed bottom-5 right-5 z-[70] rounded-xl bg-slate-900 text-white px-5 py-3 shadow-xl text-sm flex items-center gap-2">
                    <CheckCircle2 size={17} className="text-emerald-400" />
                    {toast}
                </div>
            )}
        </div>
    );
}

function StatCard({
    title, value, subtitle, icon, color
}: {
    title: string;
    value: string | number;
    subtitle: string;
    icon: React.ReactNode;
    color: "blue" | "green" | "amber" | "red";
}) {
    const colors = {
        blue: "bg-blue-50 text-blue-600",
        green: "bg-emerald-50 text-emerald-600",
        amber: "bg-amber-50 text-amber-600",
        red: "bg-rose-50 text-rose-600",
    };

    return (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${colors[color]}`}>
                    {icon}
                </div>
                <Receipt size={17} className="text-slate-300" />
            </div>
            <p className="text-sm text-slate-500 mt-4">{title}</p>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
                {value}
            </h3>
            <p className="text-xs text-slate-400 mt-1">{subtitle}</p>
        </div>
    );
}

function PaymentBar({
    label, amount, total, color
}: {
    label: string;
    amount: number;
    total: number;
    color: string;
}) {
    const percentage = total > 0 ? (amount / total) * 100 : 0;

    return (
        <div>
            <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-slate-600">{label}</span>
                <span className="text-sm font-semibold text-slate-900">
                    {formatCurrency(amount)}
                </span>
            </div>
            <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                    className={`h-full rounded-full transition-all duration-500 ${color}`}
                    style={{ width: `${percentage}%` }}
                />
            </div>
        </div>
    );
}

function FormField({
    label, required, children
}: {
    label: string;
    required?: boolean;
    children: React.ReactNode;
}) {
    return (
        <label className="block space-y-1.5">
            <span className="text-sm font-semibold text-slate-700">
                {label} {required && <span className="text-red-500">*</span>}
            </span>
            {children}
        </label>
    );
}

function FilterSelect({
    value, onChange, options
}: {
    value: string;
    onChange: (value: string) => void;
    options: { value: string; label: string }[];
}) {
    return (
        <div className="relative">
            <Filter
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                size={15}
            />
            <select
                value={value}
                onChange={e => onChange(e.target.value)}
                className="w-full sm:w-48 appearance-none rounded-xl border border-slate-200 bg-white pl-9 pr-9 py-3 text-sm outline-none focus:border-blue-400"
            >
                {options.map(option => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
            <ChevronDown
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                size={15}
            />
        </div>
    );
}
