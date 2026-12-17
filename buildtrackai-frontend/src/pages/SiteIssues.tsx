
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
    Plus, Search, AlertTriangle, CheckCircle2, Clock3, X,
    Pencil, Trash2, MapPin, CalendarDays, User,
    Upload, Filter, ChevronDown, ShieldAlert, Zap, Droplets,
    Building2, Wrench, ClipboardList
} from "lucide-react";

type IssueStatus = "Open" | "In Progress" | "Resolved";
type Priority = "Low" | "Medium" | "High" | "Critical";
type Category = "Safety" | "Structural" | "Electrical" | "Plumbing" | "Equipment" | "Other";

type SiteIssue = {
    id: string;
    projectId: number;
    projectName: string;
    site: string;
    title: string;
    description: string;
    category: Category;
    priority: Priority;
    status: IssueStatus;
    reportedDate: string;
    assignedTo: string;
    photo: string;
};

type Project = {
    id: number;
    name: string;
};

const STORAGE_KEY = "buildtrackai_site_issues";
const PROJECT_KEY = "buildtrackai_projects";

const categories: Category[] = [
    "Safety", "Structural", "Electrical", "Plumbing", "Equipment", "Other"
];

const priorities: Priority[] = ["Low", "Medium", "High", "Critical"];

const emptyForm = {
    projectId: "",
    site: "",
    title: "",
    description: "",
    category: "Safety" as Category,
    priority: "Medium" as Priority,
    status: "Open" as IssueStatus,
    reportedDate: new Date().toISOString().slice(0, 10),
    assignedTo: "",
    photo: "",
};

const initialIssues: SiteIssue[] = [
    {
        id: "ISS-001",
        projectId: 1,
        projectName: "Skyline Residential Tower",
        site: "Main Construction Site",
        title: "Steel reinforcement material delay",
        description: "Required reinforcement steel has not arrived at the construction site. This may affect the scheduled concrete work.",
        category: "Structural",
        priority: "High",
        status: "Open",
        reportedDate: new Date().toISOString().slice(0, 10),
        assignedTo: "Senior Engineer",
        photo: "",
    },
    {
        id: "ISS-002",
        projectId: 2,
        projectName: "Green Valley Commercial Complex",
        site: "Block A",
        title: "Electrical wiring inspection required",
        description: "Electrical wiring in the second floor needs additional inspection before wall finishing.",
        category: "Electrical",
        priority: "Medium",
        status: "In Progress",
        reportedDate: new Date().toISOString().slice(0, 10),
        assignedTo: "Site Engineer",
        photo: "",
    },
    {
        id: "ISS-003",
        projectId: 3,
        projectName: "Modern Healthcare Center",
        site: "Foundation Area",
        title: "Water accumulation near foundation",
        description: "Rainwater has accumulated around the excavation area. Drainage work is required.",
        category: "Safety",
        priority: "Critical",
        status: "Open",
        reportedDate: new Date().toISOString().slice(0, 10),
        assignedTo: "Site Supervisor",
        photo: "",
    },
];

const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100";

const priorityStyles: Record<Priority, string> = {
    Low: "bg-slate-100 text-slate-600 border-slate-200",
    Medium: "bg-blue-50 text-blue-700 border-blue-200",
    High: "bg-amber-50 text-amber-700 border-amber-200",
    Critical: "bg-rose-50 text-rose-700 border-rose-200",
};

const statusStyles: Record<IssueStatus, string> = {
    Open: "bg-rose-50 text-rose-700 border-rose-200",
    "In Progress": "bg-blue-50 text-blue-700 border-blue-200",
    Resolved: "bg-emerald-50 text-emerald-700 border-emerald-200",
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

function readIssues(): SiteIssue[] {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        if (!data) return initialIssues;
        const parsed = JSON.parse(data);
        return Array.isArray(parsed) ? parsed : initialIssues;
    } catch {
        return initialIssues;
    }
}

function getCategoryIcon(category: Category) {
    switch (category) {
        case "Safety": return <ShieldAlert size={17} />;
        case "Structural": return <Building2 size={17} />;
        case "Electrical": return <Zap size={17} />;
        case "Plumbing": return <Droplets size={17} />;
        case "Equipment": return <Wrench size={17} />;
        default: return <ClipboardList size={17} />;
    }
}

export default function SiteIssues() {
    const [projects] = useState<Project[]>(readProjects);
    const [issues, setIssues] = useState<SiteIssue[]>(readIssues);
    const [search, setSearch] = useState("");
    const [projectFilter, setProjectFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");
    const [priorityFilter, setPriorityFilter] = useState("all");
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [toast, setToast] = useState("");
    const [form, setForm] = useState(emptyForm);
    const fileRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(issues));
    }, [issues]);

    const filteredIssues = useMemo(() => {
        return issues.filter(issue => {
            const term = search.toLowerCase();

            const matchesSearch =
                issue.title.toLowerCase().includes(term) ||
                issue.projectName.toLowerCase().includes(term) ||
                issue.site.toLowerCase().includes(term) ||
                issue.description.toLowerCase().includes(term) ||
                issue.assignedTo.toLowerCase().includes(term);

            const matchesProject =
                projectFilter === "all" ||
                issue.projectId.toString() === projectFilter;

            const matchesStatus =
                statusFilter === "all" || issue.status === statusFilter;

            const matchesPriority =
                priorityFilter === "all" || issue.priority === priorityFilter;

            return matchesSearch && matchesProject && matchesStatus && matchesPriority;
        }).sort((a, b) => b.reportedDate.localeCompare(a.reportedDate));
    }, [issues, search, projectFilter, statusFilter, priorityFilter]);

    const totalIssues = issues.length;
    const openIssues = issues.filter(i => i.status === "Open").length;
    const inProgressIssues = issues.filter(i => i.status === "In Progress").length;
    const resolvedIssues = issues.filter(i => i.status === "Resolved").length;
    const criticalIssues = issues.filter(i => i.priority === "Critical" && i.status !== "Resolved").length;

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

    function openEdit(issue: SiteIssue) {
        setEditingId(issue.id);
        setForm({
            projectId: String(issue.projectId),
            site: issue.site,
            title: issue.title,
            description: issue.description,
            category: issue.category,
            priority: issue.priority,
            status: issue.status,
            reportedDate: issue.reportedDate,
            assignedTo: issue.assignedTo,
            photo: issue.photo,
        });
        setShowModal(true);
    }

    function handlePhoto(file?: File) {
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            notify("Please select a valid image.");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            notify("Image must be smaller than 5 MB.");
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            setForm(prev => ({ ...prev, photo: String(reader.result) }));
        };
        reader.readAsDataURL(file);
    }

    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        const project = projects.find(p => p.id === Number(form.projectId));

        if (!project) {
            notify("Please select a valid project.");
            return;
        }

        const issue: SiteIssue = {
            id: editingId || `ISS-${Date.now()}`,
            projectId: project.id,
            projectName: project.name,
            site: form.site.trim(),
            title: form.title.trim(),
            description: form.description.trim(),
            category: form.category,
            priority: form.priority,
            status: form.status,
            reportedDate: form.reportedDate,
            assignedTo: form.assignedTo.trim(),
            photo: form.photo,
        };

        if (editingId) {
            setIssues(prev => prev.map(i => i.id === editingId ? issue : i));
            notify("Issue updated successfully.");
        } else {
            setIssues(prev => [issue, ...prev]);
            notify("New site issue reported successfully.");
        }

        setShowModal(false);
        setEditingId(null);
        setForm(emptyForm);
    }

    function handleDelete() {
        if (!deleteId) return;
        setIssues(prev => prev.filter(i => i.id !== deleteId));
        setDeleteId(null);
        notify("Issue deleted successfully.");
    }

    function changeStatus(issue: SiteIssue, status: IssueStatus) {
        setIssues(prev => prev.map(i =>
            i.id === issue.id ? { ...i, status } : i
        ));
        notify(`Issue marked as ${status}.`);
    }

    return (
        <div className="w-full min-w-0 space-y-6 sm:space-y-8 animate-[fadeUp_.4s_ease-out]">

            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
                        <ClipboardList size={15} />
                        <span>Construction Management</span>
                        <span>/</span>
                        <span className="text-blue-600 font-medium">Site Issues</span>
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
                        Site Issues Management
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Report, assign and resolve construction site issues.
                    </p>
                </div>

                <button
                    onClick={openCreate}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition"
                >
                    <Plus size={18} />
                    Report New Issue
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <StatCard
                    title="Total Issues"
                    value={totalIssues}
                    subtitle="All reported issues"
                    icon={<ClipboardList size={21} />}
                    color="blue"
                />
                <StatCard
                    title="Open Issues"
                    value={openIssues}
                    subtitle="Waiting for action"
                    icon={<AlertTriangle size={21} />}
                    color="red"
                />
                <StatCard
                    title="In Progress"
                    value={inProgressIssues}
                    subtitle="Currently being handled"
                    icon={<Clock3 size={21} />}
                    color="amber"
                />
                <StatCard
                    title="Resolved"
                    value={resolvedIssues}
                    subtitle="Successfully resolved"
                    icon={<CheckCircle2 size={21} />}
                    color="green"
                />
            </div>

            {/* Critical alert */}
            {criticalIssues > 0 && (
                <div className="flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
                        <ShieldAlert size={21} />
                    </div>
                    <div className="flex-1">
                        <p className="text-sm font-bold text-rose-800">
                            Critical issues need attention
                        </p>
                        <p className="text-xs text-rose-700 mt-1">
                            {criticalIssues} unresolved critical {criticalIssues === 1 ? "issue" : "issues"} require immediate attention.
                        </p>
                    </div>
                </div>
            )}

            {/* Filters */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                <div className="flex flex-col xl:flex-row gap-3">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Search issues, projects, sites..."
                            className={`${inputClass} pl-10 bg-slate-50`}
                        />
                    </div>

                    <FilterSelect
                        value={projectFilter}
                        onChange={setProjectFilter}
                        options={[
                            { value: "all", label: "All Projects" },
                            ...projects.map(p => ({ value: String(p.id), label: p.name })),
                        ]}
                    />

                    <FilterSelect
                        value={statusFilter}
                        onChange={setStatusFilter}
                        options={[
                            { value: "all", label: "All Status" },
                            { value: "Open", label: "Open" },
                            { value: "In Progress", label: "In Progress" },
                            { value: "Resolved", label: "Resolved" },
                        ]}
                    />

                    <FilterSelect
                        value={priorityFilter}
                        onChange={setPriorityFilter}
                        options={[
                            { value: "all", label: "All Priorities" },
                            ...priorities.map(p => ({ value: p, label: p })),
                        ]}
                    />
                </div>
            </div>

            {/* Issue list */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-lg font-bold text-slate-900">Reported Issues</h2>
                    <p className="text-sm text-slate-500 mt-1">
                        {filteredIssues.length} issues found
                    </p>
                </div>
            </div>

            {filteredIssues.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
                    <AlertTriangle className="mx-auto text-slate-300" size={42} />
                    <h3 className="mt-4 font-semibold text-slate-800">No issues found</h3>
                    <p className="mt-1 text-sm text-slate-500">
                        Try changing your filters or report a new issue.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                    {filteredIssues.map(issue => (
                        <div key={issue.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-md transition">
                            {issue.photo && (
                                <img
                                    src={issue.photo}
                                    alt="Site issue"
                                    className="w-full h-44 object-cover"
                                />
                            )}

                            <div className="p-5 space-y-4">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-start gap-3 min-w-0">
                                        <div className="w-10 h-10 shrink-0 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center">
                                            {getCategoryIcon(issue.category)}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-xs font-semibold text-blue-600 mb-1">
                                                {issue.id}
                                            </p>
                                            <h3 className="font-bold text-slate-900 break-words">
                                                {issue.title}
                                            </h3>
                                            <p className="text-sm text-slate-500 mt-1">
                                                {issue.projectName}
                                            </p>
                                        </div>
                                    </div>

                                    <span className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-semibold ${priorityStyles[issue.priority]}`}>
                                        {issue.priority}
                                    </span>
                                </div>

                                <p className="text-sm text-slate-600 leading-relaxed">
                                    {issue.description}
                                </p>

                                <div className="flex flex-wrap gap-2">
                                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                                        {getCategoryIcon(issue.category)}
                                        {issue.category}
                                    </span>
                                    <span className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${statusStyles[issue.status]}`}>
                                        {issue.status}
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3">
                                    <InfoItem icon={<MapPin size={15} />} label="Site" value={issue.site} />
                                    <InfoItem icon={<CalendarDays size={15} />} label="Reported" value={issue.reportedDate} />
                                    <InfoItem icon={<User size={15} />} label="Assigned To" value={issue.assignedTo || "Unassigned"} />
                                    <InfoItem icon={<AlertTriangle size={15} />} label="Priority" value={issue.priority} />
                                </div>

                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-100 pt-3">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs text-slate-400">Update status:</span>
                                        <select
                                            value={issue.status}
                                            onChange={e => changeStatus(issue, e.target.value as IssueStatus)}
                                            className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-blue-400"
                                        >
                                            <option value="Open">Open</option>
                                            <option value="In Progress">In Progress</option>
                                            <option value="Resolved">Resolved</option>
                                        </select>
                                    </div>

                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => openEdit(issue)}
                                            className="p-2 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition"
                                            title="Edit issue"
                                        >
                                            <Pencil size={16} />
                                        </button>
                                        <button
                                            onClick={() => setDeleteId(issue.id)}
                                            className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition"
                                            title="Delete issue"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create / Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 sm:p-5 backdrop-blur-sm">
                    <div className="w-full max-w-3xl max-h-[92vh] overflow-y-auto bg-white rounded-2xl shadow-2xl">
                        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">
                                    {editingId ? "Edit Site Issue" : "Report New Issue"}
                                </h2>
                                <p className="text-xs text-slate-500 mt-1">
                                    Provide details about the construction site issue.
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
                                <FormField label="Project" required>
                                    <select
                                        required
                                        value={form.projectId}
                                        onChange={e => setForm(p => ({ ...p, projectId: e.target.value }))}
                                        className={inputClass}
                                    >
                                        <option value="">Select project</option>
                                        {projects.map(p => (
                                            <option key={p.id} value={p.id}>{p.name}</option>
                                        ))}
                                    </select>
                                </FormField>

                                <FormField label="Site / Block" required>
                                    <input
                                        required
                                        value={form.site}
                                        onChange={e => setForm(p => ({ ...p, site: e.target.value }))}
                                        placeholder="e.g. Block A, Floor 3"
                                        className={inputClass}
                                    />
                                </FormField>

                                <FormField label="Issue Title" required>
                                    <input
                                        required
                                        value={form.title}
                                        onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                                        placeholder="Enter issue title"
                                        className={inputClass}
                                    />
                                </FormField>

                                <FormField label="Category" required>
                                    <select
                                        value={form.category}
                                        onChange={e => setForm(p => ({ ...p, category: e.target.value as Category }))}
                                        className={inputClass}
                                    >
                                        {categories.map(c => <option key={c}>{c}</option>)}
                                    </select>
                                </FormField>

                                <FormField label="Priority" required>
                                    <select
                                        value={form.priority}
                                        onChange={e => setForm(p => ({ ...p, priority: e.target.value as Priority }))}
                                        className={inputClass}
                                    >
                                        {priorities.map(p => <option key={p}>{p}</option>)}
                                    </select>
                                </FormField>

                                <FormField label="Status">
                                    <select
                                        value={form.status}
                                        onChange={e => setForm(p => ({ ...p, status: e.target.value as IssueStatus }))}
                                        className={inputClass}
                                    >
                                        <option>Open</option>
                                        <option>In Progress</option>
                                        <option>Resolved</option>
                                    </select>
                                </FormField>

                                <FormField label="Reported Date" required>
                                    <input
                                        required
                                        type="date"
                                        value={form.reportedDate}
                                        onChange={e => setForm(p => ({ ...p, reportedDate: e.target.value }))}
                                        className={inputClass}
                                    />
                                </FormField>

                                <FormField label="Assigned To">
                                    <input
                                        value={form.assignedTo}
                                        onChange={e => setForm(p => ({ ...p, assignedTo: e.target.value }))}
                                        placeholder="e.g. Senior Engineer"
                                        className={inputClass}
                                    />
                                </FormField>
                            </div>

                            <FormField label="Issue Description" required>
                                <textarea
                                    required
                                    rows={4}
                                    value={form.description}
                                    onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                                    placeholder="Describe the issue, its impact and required action..."
                                    className={`${inputClass} resize-none`}
                                />
                            </FormField>

                            <FormField label="Issue Photo">
                                <input
                                    ref={fileRef}
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={e => handlePhoto(e.target.files?.[0])}
                                />

                                {form.photo ? (
                                    <div className="relative rounded-xl overflow-hidden border border-slate-200">
                                        <img src={form.photo} alt="Issue preview" className="w-full max-h-56 object-cover" />
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setForm(p => ({ ...p, photo: "" }));
                                                if (fileRef.current) fileRef.current.value = "";
                                            }}
                                            className="absolute top-2 right-2 bg-white rounded-full p-2 shadow"
                                        >
                                            <X size={16} />
                                        </button>
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => fileRef.current?.click()}
                                        className="w-full flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 py-7 text-slate-500 hover:border-blue-400 hover:bg-blue-50 transition"
                                    >
                                        <Upload size={22} />
                                        <span className="text-sm font-medium">Upload issue photo</span>
                                        <span className="text-xs">PNG, JPG up to 5 MB</span>
                                    </button>
                                )}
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
                                    {editingId ? "Save Changes" : "Report Issue"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete confirmation */}
            {deleteId && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-sm bg-white rounded-2xl p-6 shadow-2xl">
                        <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mb-4">
                            <Trash2 size={22} />
                        </div>
                        <h3 className="text-lg font-bold text-slate-900">Delete Issue?</h3>
                        <p className="text-sm text-slate-500 mt-2">
                            This action cannot be undone.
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
    icon: ReactNode;
    color: "blue" | "green" | "red" | "amber";
}) {
    const colors = {
        blue: "bg-blue-50 text-blue-600",
        green: "bg-emerald-50 text-emerald-600",
        red: "bg-rose-50 text-rose-600",
        amber: "bg-amber-50 text-amber-600",
    };

    return (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${colors[color]}`}>
                    {icon}
                </div>
                <AlertTriangle size={17} className="text-slate-300" />
            </div>
            <p className="text-sm text-slate-500 mt-4">{title}</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{value}</h3>
            <p className="text-xs text-slate-400 mt-1">{subtitle}</p>
        </div>
    );
}

function InfoItem({
    icon, label, value
}: {
    icon: ReactNode;
    label: string;
    value: string;
}) {
    return (
        <div className="flex items-center gap-2 min-w-0">
            <div className="text-slate-400">{icon}</div>
            <div className="min-w-0">
                <p className="text-[11px] text-slate-400">{label}</p>
                <p className="text-xs font-semibold text-slate-700 truncate">{value}</p>
            </div>
        </div>
    );
}

function FormField({
    label, required, children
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
    value, onChange, options
}: {
    value: string;
    onChange: (value: string) => void;
    options: { value: string; label: string }[];
}) {
    return (
        <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={15} />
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
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={15} />
        </div>
    );
}
