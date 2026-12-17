
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import {
    Plus, Search, Users, UserCheck, UserX, ShieldCheck,
    Pencil, X, Mail, Phone, Filter, ChevronDown,
    CheckCircle2, Building2, Loader2, AlertCircle
} from "lucide-react";
import axios from "axios";
import employeeService, {
    type EmployeeApiDto,
    type EmployeeRole,
} from "../services/employeeService";

type EmployeeStatus = "Active" | "Inactive";

type TeamMember = {
    id: string;
    employeeId: string;
    name: string;
    email: string;
    phone: string;
    role: EmployeeRole;
    department: string;
    projectName: string;
    joiningDate: string;
    status: EmployeeStatus;
};

const roles: EmployeeRole[] = [
    "Admin",
    "CEO",
    "SeniorEngineer",
    "SiteEngineer",
];

const roleLabels: Record<EmployeeRole, string> = {
    Admin: "Admin",
    CEO: "CEO",
    SeniorEngineer: "Senior Engineer",
    SiteEngineer: "Site Engineer",
};

const roleStyles: Record<EmployeeRole, string> = {
    Admin: "bg-violet-50 text-violet-700 border-violet-200",
    CEO: "bg-amber-50 text-amber-700 border-amber-200",
    SeniorEngineer: "bg-blue-50 text-blue-700 border-blue-200",
    SiteEngineer: "bg-cyan-50 text-cyan-700 border-cyan-200",
};

const avatarColors = [
    "bg-blue-100 text-blue-700",
    "bg-violet-100 text-violet-700",
    "bg-emerald-100 text-emerald-700",
    "bg-amber-100 text-amber-700",
    "bg-rose-100 text-rose-700",
];

const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100";

type EmployeeForm = {
    name: string;
    email: string;
    password: string;
    role: EmployeeRole;
};

const emptyForm: EmployeeForm = {
    name: "",
    email: "",
    password: "",
    role: "SiteEngineer",
};

function mapEmployee(dto: EmployeeApiDto): TeamMember {
    const validRole = dto.roles.find(
        (role): role is EmployeeRole =>
            roles.includes(role as EmployeeRole)
    ) ?? "SiteEngineer";

    return {
        id: dto.id,
        employeeId: `EMP-${dto.id.slice(0, 6).toUpperCase()}`,
        name: dto.fullName,
        email: dto.email,
        phone: dto.phoneNumber ?? "",
        role: validRole,
        department: "Not assigned",
        projectName: "Not assigned",
        joiningDate: dto.createdAt
            ? new Date(dto.createdAt).toLocaleDateString()
            : "Not available",
        status: dto.isActive ? "Active" : "Inactive",
    };
}

function getErrorMessage(error: unknown): string {
    if (axios.isAxiosError(error)) {
        const data = error.response?.data;

        if (typeof data === "string") return data;

        if (data?.message) return data.message;
        if (data?.title) return data.title;
        if (data?.errors) {
            return Object.values(data.errors).flat().join(" ");
        }

        if (error.response?.status === 401) {
            return "Your session has expired. Please login again.";
        }

        if (error.response?.status === 403) {
            return "You do not have permission to perform this action. Admin access is required.";
        }

        if (!error.response) {
            return "Cannot connect to the backend server. Please check whether the API is running.";
        }

        return `Request failed (${error.response.status}).`;
    }

    return error instanceof Error
        ? error.message
        : "Something went wrong.";
}

export default function TeamMembers() {
    const [members, setMembers] = useState<TeamMember[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [apiError, setApiError] = useState("");

    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");

    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [toast, setToast] = useState("");
    const [form, setForm] = useState<EmployeeForm>(emptyForm);

    async function loadEmployees() {
        try {
            setLoading(true);
            setApiError("");

            const data = await employeeService.getAll();
            setMembers(data.map(mapEmployee));
        } catch (error) {
            setApiError(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        void loadEmployees();
    }, []);

    function notify(message: string) {
        setToast(message);
        window.setTimeout(() => setToast(""), 3000);
    }

    const filteredMembers = useMemo(() => {
        return members.filter(member => {
            const term = search.toLowerCase();

            const matchesSearch =
                member.name.toLowerCase().includes(term) ||
                member.email.toLowerCase().includes(term) ||
                member.employeeId.toLowerCase().includes(term);

            const matchesRole =
                roleFilter === "all" || member.role === roleFilter;

            const matchesStatus =
                statusFilter === "all" || member.status === statusFilter;

            return matchesSearch && matchesRole && matchesStatus;
        }).sort((a, b) => a.name.localeCompare(b.name));
    }, [members, search, roleFilter, statusFilter]);

    const totalMembers = members.length;

    const activeMembers = members.filter(
        member => member.status === "Active"
    ).length;

    const inactiveMembers = members.filter(
        member => member.status === "Inactive"
    ).length;

    const assignedMembers = members.filter(
        member => member.projectName !== "Not assigned"
    ).length;

    function openCreate() {
        setEditingId(null);
        setForm(emptyForm);
        setShowModal(true);
    }

    function openEdit(member: TeamMember) {
        setEditingId(member.id);

        setForm({
            name: member.name,
            email: member.email,
            password: "",
            role: member.role,
        });

        setShowModal(true);
    }

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (saving) return;

        try {
            setSaving(true);

            if (editingId) {
                const existingMember = members.find(
                    member => member.id === editingId
                );

                if (!existingMember) {
                    notify("Employee not found.");
                    return;
                }

                if (existingMember.role !== form.role) {
                    await employeeService.updateRole(
                        editingId,
                        form.role
                    );
                }

                await loadEmployees();

                notify(
                    existingMember.role === form.role
                        ? "No role changes were made."
                        : "Employee role updated successfully."
                );
            } else {
                await employeeService.create({
                    fullName: form.name.trim(),
                    email: form.email.trim(),
                    password: form.password,
                    role: form.role,
                });

                await loadEmployees();
                notify("Employee account created successfully.");
            }

            setShowModal(false);
            setEditingId(null);
            setForm(emptyForm);
        } catch (error) {
            notify(getErrorMessage(error));
        } finally {
            setSaving(false);
        }
    }

    async function toggleStatus(member: TeamMember) {
        const newStatus = member.status === "Active" ? "Inactive" : "Active";
        const newIsActive = newStatus === "Active";

        try {
            await employeeService.updateStatus(member.id, newIsActive);

            setMembers(prev =>
                prev.map(item =>
                    item.id === member.id
                        ? { ...item, status: newStatus }
                        : item
                )
            );

            notify(`${member.name} marked as ${newStatus}.`);
        } catch (error) {
            notify(getErrorMessage(error));
        }
    }

    return (
        <div className="w-full min-w-0 space-y-6 sm:space-y-8 animate-[fadeUp_.4s_ease-out]">

            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
                        <Users size={15} />
                        <span>Organization</span>
                        <span>/</span>
                        <span className="text-blue-600 font-medium">
                            Team Members
                        </span>
                    </div>

                    <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
                        Team Members
                    </h1>

                    <p className="text-sm text-slate-500 mt-1">
                        Manage employees, roles and account status.
                    </p>
                </div>

                <button
                    onClick={openCreate}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition"
                >
                    <Plus size={18} />
                    Add Team Member
                </button>
            </div>

            {/* API Error */}
            {apiError && (
                <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
                    <AlertCircle size={19} className="text-red-600 mt-0.5 shrink-0" />
                    <div className="flex-1">
                        <p className="text-sm font-semibold text-red-700">
                            Could not load employees
                        </p>
                        <p className="text-sm text-red-600 mt-1">
                            {apiError}
                        </p>
                        <button
                            onClick={() => void loadEmployees()}
                            className="text-sm font-semibold text-red-700 underline mt-2"
                        >
                            Try again
                        </button>
                    </div>
                </div>
            )}

            {/* Statistics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <StatCard
                    title="Total Employees"
                    value={loading ? "—" : totalMembers}
                    subtitle="Registered team members"
                    icon={<Users size={21} />}
                    color="blue"
                />

                <StatCard
                    title="Active Members"
                    value={loading ? "—" : activeMembers}
                    subtitle="Currently active"
                    icon={<UserCheck size={21} />}
                    color="green"
                />

                <StatCard
                    title="Inactive Members"
                    value={loading ? "—" : inactiveMembers}
                    subtitle="Currently inactive"
                    icon={<UserX size={21} />}
                    color="red"
                />

                <StatCard
                    title="Project Assigned"
                    value={loading ? "—" : assignedMembers}
                    subtitle="Project membership integration pending"
                    icon={<Building2 size={21} />}
                    color="purple"
                />
            </div>

            {/* Role overview */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h2 className="font-bold text-slate-900">
                            Team Distribution
                        </h2>
                        <p className="text-xs text-slate-500 mt-1">
                            Employees grouped by their assigned roles
                        </p>
                    </div>

                    <ShieldCheck className="text-slate-300" size={22} />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {roles.map(role => {
                        const count = members.filter(
                            member => member.role === role
                        ).length;

                        return (
                            <button
                                key={role}
                                onClick={() =>
                                    setRoleFilter(
                                        roleFilter === role ? "all" : role
                                    )
                                }
                                className={`rounded-xl border p-3 text-left transition ${roleFilter === role
                                        ? "border-blue-400 bg-blue-50"
                                        : "border-slate-100 bg-slate-50 hover:border-slate-300"
                                    }`}
                            >
                                <p className="text-xs text-slate-500">
                                    {roleLabels[role]}
                                </p>
                                <p className="text-xl font-bold text-slate-900 mt-1">
                                    {loading ? "—" : count}
                                </p>
                                <p className="text-[11px] text-slate-400">
                                    Employees
                                </p>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Search and filters */}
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
                            placeholder="Search name, email or employee ID..."
                            className={`${inputClass} pl-10 bg-slate-50`}
                        />
                    </div>

                    <FilterSelect
                        value={roleFilter}
                        onChange={setRoleFilter}
                        options={[
                            { value: "all", label: "All Roles" },
                            ...roles.map(role => ({
                                value: role,
                                label: roleLabels[role],
                            })),
                        ]}
                    />

                    <FilterSelect
                        value={statusFilter}
                        onChange={setStatusFilter}
                        options={[
                            { value: "all", label: "All Status" },
                            { value: "Active", label: "Active" },
                            { value: "Inactive", label: "Inactive" },
                        ]}
                    />
                </div>
            </div>

            {/* Employee list */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-lg font-bold text-slate-900">
                        Employee Directory
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">
                        {loading ? "Loading employees..." : `${filteredMembers.length} employees found`}
                    </p>
                </div>

                <button
                    onClick={() => void loadEmployees()}
                    disabled={loading}
                    className="text-sm font-semibold text-blue-600 hover:text-blue-700 disabled:opacity-50"
                >
                    Refresh
                </button>
            </div>

            {loading ? (
                <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center">
                    <Loader2 className="mx-auto animate-spin text-blue-600" size={32} />
                    <p className="mt-3 text-sm text-slate-500">
                        Loading employees from database...
                    </p>
                </div>
            ) : filteredMembers.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
                    <Users className="mx-auto text-slate-300" size={42} />
                    <h3 className="mt-4 font-semibold text-slate-800">
                        No team members found
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                        Try changing the filters or add a new employee.
                    </p>
                </div>
            ) : (
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[850px] text-left">
                            <thead className="bg-slate-50 border-b border-slate-200">
                                <tr>
                                    <th className="px-5 py-4 text-xs font-semibold text-slate-500">EMPLOYEE</th>
                                    <th className="px-5 py-4 text-xs font-semibold text-slate-500">ROLE</th>
                                    <th className="px-5 py-4 text-xs font-semibold text-slate-500">PROJECT</th>
                                    <th className="px-5 py-4 text-xs font-semibold text-slate-500">CONTACT</th>
                                    <th className="px-5 py-4 text-xs font-semibold text-slate-500">STATUS</th>
                                    <th className="px-5 py-4 text-xs font-semibold text-slate-500">ACTIONS</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {filteredMembers.map((member, index) => (
                                    <tr key={member.id} className="hover:bg-slate-50/70 transition">
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${avatarColors[index % avatarColors.length]}`}>
                                                    {member.name
                                                        .split(" ")
                                                        .map(n => n[0])
                                                        .slice(0, 2)
                                                        .join("")
                                                        .toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-sm text-slate-900">
                                                        {member.name}
                                                    </p>
                                                    <p className="text-xs text-slate-400 mt-1">
                                                        {member.employeeId}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-5 py-4">
                                            <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${roleStyles[member.role]}`}>
                                                {roleLabels[member.role]}
                                            </span>
                                            <p className="text-xs text-slate-400 mt-1">
                                                {member.department}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-2 text-sm text-slate-600">
                                                <Building2 size={15} className="text-slate-400 shrink-0" />
                                                <span className="max-w-44 truncate">
                                                    {member.projectName}
                                                </span>
                                            </div>
                                        </td>

                                        <td className="px-5 py-4">
                                            <p className="flex items-center gap-2 text-xs text-slate-600">
                                                <Mail size={13} className="text-slate-400" />
                                                {member.email}
                                            </p>
                                            <p className="flex items-center gap-2 text-xs text-slate-400 mt-2">
                                                <Phone size={13} />
                                                {member.phone || "Not provided"}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            <button
                                                onClick={() => void toggleStatus(member)}
                                                className={`rounded-full px-3 py-1 text-xs font-semibold ${member.status === "Active"
                                                        ? "bg-emerald-50 text-emerald-700"
                                                        : "bg-slate-100 text-slate-600"
                                                    }`}
                                            >
                                                {member.status}
                                            </button>
                                        </td>

                                        <td className="px-5 py-4">
                                            <button
                                                onClick={() => openEdit(member)}
                                                className="p-2 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition"
                                                title="Change employee role"
                                            >
                                                <Pencil size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Create / Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 sm:p-5 backdrop-blur-sm">
                    <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-white rounded-2xl shadow-2xl">
                        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">
                                    {editingId ? "Update Employee Role" : "Add Team Member"}
                                </h2>
                                <p className="text-xs text-slate-500 mt-1">
                                    {editingId
                                        ? "Update the employee's system role."
                                        : "Create a new employee account."}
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
                                <FormField label="Full Name" required>
                                    <input
                                        required
                                        disabled={!!editingId}
                                        value={form.name}
                                        onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                                        placeholder="Enter employee name"
                                        className={`${inputClass} disabled:bg-slate-50 disabled:text-slate-500`}
                                    />
                                </FormField>

                                <FormField label="Email Address" required>
                                    <input
                                        required
                                        type="email"
                                        disabled={!!editingId}
                                        value={form.email}
                                        onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                                        placeholder="employee@company.com"
                                        className={`${inputClass} disabled:bg-slate-50 disabled:text-slate-500`}
                                    />
                                </FormField>

                                {!editingId && (
                                    <FormField label="Temporary Password" required>
                                        <input
                                            required
                                            type="password"
                                            minLength={8}
                                            value={form.password}
                                            onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                                            placeholder="Minimum 8 characters"
                                            className={inputClass}
                                        />
                                    </FormField>
                                )}

                                <FormField label="System Role" required>
                                    <select
                                        value={form.role}
                                        onChange={e => setForm(p => ({
                                            ...p,
                                            role: e.target.value as EmployeeRole,
                                        }))}
                                        className={inputClass}
                                    >
                                        {roles.map(role => (
                                            <option key={role} value={role}>
                                                {roleLabels[role]}
                                            </option>
                                        ))}
                                    </select>
                                </FormField>
                            </div>

                            <div className="rounded-xl bg-blue-50 border border-blue-100 p-3">
                                <div className="flex items-start gap-2">
                                    <ShieldCheck size={17} className="text-blue-600 mt-0.5 shrink-0" />
                                    <p className="text-xs text-blue-800 leading-relaxed">
                                        {editingId
                                            ? "Only the system role can be changed here. Name, email and other account details are managed separately."
                                            : "The employee account and selected Identity role will be saved through the ASP.NET Core API. Project assignment is handled separately through Project Members."}
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 border-t border-slate-100 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    disabled={saving}
                                    className="px-5 py-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 shadow-lg shadow-blue-600/20 disabled:opacity-60"
                                >
                                    {saving && <Loader2 size={16} className="animate-spin" />}
                                    {saving
                                        ? "Saving..."
                                        : editingId
                                            ? "Update Role"
                                            : "Create Employee"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Toast */}
            {toast && (
                <div className="fixed bottom-5 right-5 z-[70] max-w-sm rounded-xl bg-slate-900 text-white px-5 py-3 shadow-xl text-sm flex items-center gap-2">
                    <CheckCircle2 size={17} className="text-emerald-400 shrink-0" />
                    {toast}
                </div>
            )}
        </div>
    );
}

function StatCard({
    title,
    value,
    subtitle,
    icon,
    color,
}: {
    title: string;
    value: string | number;
    subtitle: string;
    icon: ReactNode;
    color: "blue" | "green" | "red" | "purple";
}) {
    const colors = {
        blue: "bg-blue-50 text-blue-600",
        green: "bg-emerald-50 text-emerald-600",
        red: "bg-rose-50 text-rose-600",
        purple: "bg-violet-50 text-violet-600",
    };

    return (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${colors[color]}`}>
                    {icon}
                </div>
                <Users size={17} className="text-slate-300" />
            </div>

            <p className="text-sm text-slate-500 mt-4">{title}</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{value}</h3>
            <p className="text-xs text-slate-400 mt-1">{subtitle}</p>
        </div>
    );
}

function FormField({
    label,
    required,
    children,
}: {
    label: string;
    required?: boolean;
    children: ReactNode;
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
    value,
    onChange,
    options,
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
