
import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeft,
    MapPin,
    CalendarDays,
    Wallet,
    Pencil,
    Building2,
    CheckCircle2,
    Clock3,
    X,
    Image as ImageIcon,
} from "lucide-react";
import projectService, { type ProjectApiDto } from "../services/projectService";

type ProjectStatus = "In Progress" | "Planning" | "Completed" | "On Hold";

type Project = {
    id: string;
    name: string;
    code: string;
    location: string;
    client: string;
    status: ProjectStatus;
    progress: number;
    budget: number;
    spent: number;
    startDate: string;
    endDate: string;
    color: string;
    image: string;
};

const fallbackImage =
    "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=1200&q=85";

const statusStyles: Record<ProjectStatus, string> = {
    "In Progress": "bg-blue-50 text-blue-700",
    Planning: "bg-violet-50 text-violet-700",
    Completed: "bg-emerald-50 text-emerald-700",
    "On Hold": "bg-amber-50 text-amber-700",
};

const formatCurrency = (amount: number) =>
    `৳${(amount / 10000000).toFixed(2)} Cr`;

const formatDate = (date: string) => {
    if (!date || date === "Not set") return "Not set";

    const parsed = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsed.getTime())) return date;

    return parsed.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};


function ProjectDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [project, setProject] = useState<Project | null>(null);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");

    const [showEdit, setShowEdit] = useState(false);
    const [toast, setToast] = useState("");

    const [form, setForm] = useState({
        name: "",
        location: "",
        client: "",
        budget: "",
        startDate: "",
        endDate: "",
        status: "Planning" as ProjectStatus,
        image: "",
    });

    const mapProject = (data: ProjectApiDto): Project => ({
        id: data.id,
        name: data.projectName,
        code: data.id.slice(0, 8).toUpperCase(),
        location: data.location,
        client: data.clientName || "Not specified",
        status:
            data.status === "Active" ? "In Progress" :
                data.status === "OnHold" ? "On Hold" :
                    data.status === "Completed" ? "Completed" : "Planning",
        progress: 0,
        budget: data.estimatedBudget,
        spent: 0,
        startDate: data.startDate?.slice(0, 10) || "Not set",
        endDate: data.expectedEndDate?.slice(0, 10) || "Not set",
        color: "blue",
        image: data.imageUrl
            ? data.imageUrl.startsWith("http")
                ? data.imageUrl
                : `http://localhost:5238${data.imageUrl}`
            : fallbackImage,
    });

    useEffect(() => {
        if (!id) {
            setLoading(false);
            return;
        }

        const loadProject = async () => {
            try {
                setLoading(true);
                setLoadError("");

                const data = await projectService.getById(id);
                setProject(mapProject(data));
            } catch (error) {
                console.error("Failed to load project:", error);
                setLoadError("Unable to load project details.");
            } finally {
                setLoading(false);
            }
        };

        loadProject();
    }, [id]);

    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <p className="text-sm font-medium text-slate-500">
                    Loading project details...
                </p>
            </div>
        );
    }
        const openEdit = () => {
        if (!project) return;

            setForm({
                name: project.name,
                location: project.location,
                client: project.client,
                budget: String(project.budget),
                startDate: project.startDate === "Not set" ? "" : project.startDate,
                endDate: project.endDate === "Not set" ? "" : project.endDate,
                status: project.status,
                image: project.image,
            });

            setShowEdit(true);
        };

    const handleUpdate = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!project || !form.name.trim() || !form.location.trim()) return;

        try {
            const payload = {
                projectName: form.name.trim(),
                clientName: form.client.trim(),
                location: form.location.trim(),
                startDate: form.startDate,
                expectedEndDate: form.endDate,
                estimatedBudget: Number(form.budget),
                status:
                    form.status === "In Progress"
                        ? "Active"
                        : form.status === "On Hold"
                            ? "OnHold"
                            : form.status,
            };

            await projectService.update(project.id, payload);

            const updatedData = await projectService.getById(project.id);
            setProject(mapProject(updatedData));

            setShowEdit(false);
            setToast("Project updated successfully.");
            window.setTimeout(() => setToast(""), 2800);
        } catch (error) {
            console.error("Failed to update project:", error);
            setToast("Unable to save project changes.");
            window.setTimeout(() => setToast(""), 2800);
        }
    };

        if (!project) {
            return (
                <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
                    <div className="mb-4 rounded-2xl bg-slate-100 p-4 text-slate-400">
                        <Building2 size={30} />
                    </div>
                    <h2 className="text-xl font-bold text-slate-900">
                        Project not found
                    </h2>
                    {loadError || "This project may have been deleted or is unavailable."}

                    <button
                        onClick={() => navigate("/projects")}
                        className="mt-5 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                        Back to Projects
                    </button>
                </div>
            );
        }

        const remainingBudget = project.budget - project.spent;
        const utilization = project.budget
            ? Math.min((project.spent / project.budget) * 100, 100)
            : 0;

        return (
            <div className="bt-root min-w-0 space-y-6 pb-8">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <button
                            onClick={() => navigate("/projects")}
                            className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-blue-600"
                        >
                            <ArrowLeft size={17} />
                            Back to Projects
                        </button>

                        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">
                            <Building2 size={14} />
                            Project Management
                        </div>

                        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                            Project Details
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            View and manage your construction project information.
                        </p>
                    </div>

                    <button
                        onClick={openEdit}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1769e0] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700"
                    >
                        <Pencil size={17} />
                        Edit Project
                    </button>
                </div>

                {/* Project cover */}
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="relative h-56 bg-slate-100 sm:h-72">
                        <img
                            src={project.image || fallbackImage}
                            alt={project.name}
                            onError={(e) => {
                                e.currentTarget.src = fallbackImage;
                            }}
                            className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/10 to-transparent" />

                        <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-8">
                            <span className="text-xs font-semibold tracking-wider text-white/75">
                                {project.code}
                            </span>
                            <h2 className="mt-2 max-w-3xl text-2xl font-bold text-white sm:text-3xl">
                                {project.name}
                            </h2>
                            <div className="mt-3 flex flex-wrap items-center gap-3">
                                <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[project.status]}`}>
                                    {project.status}
                                </span>
                                <span className="flex items-center gap-1.5 text-sm text-white/90">
                                    <MapPin size={15} />
                                    {project.location}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-3 sm:p-6">
                        <div>
                            <p className="text-xs font-medium text-slate-400">Client</p>
                            <p className="mt-1 font-semibold text-slate-800">
                                {project.client}
                            </p>
                        </div>
                        <div>
                            <p className="text-xs font-medium text-slate-400">Start Date</p>
                            <p className="mt-1 font-semibold text-slate-800">
                                {formatDate(project.startDate)}
                            </p>
                        </div>
                        <div>
                            <p className="text-xs font-medium text-slate-400">Expected Completion</p>
                            <p className="mt-1 font-semibold text-slate-800">
                                {formatDate(project.endDate)}
                            </p>
                        </div>
                    </div>
                </section>

                {/* Overview cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-slate-500">Total Budget</p>
                            <span className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                                <Wallet size={20} />
                            </span>
                        </div>
                        <p className="mt-4 text-2xl font-bold text-slate-900">
                            {formatCurrency(project.budget)}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">Allocated project budget</p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-slate-500">Amount Spent</p>
                            <span className="rounded-xl bg-amber-50 p-2.5 text-amber-600">
                                <Wallet size={20} />
                            </span>
                        </div>
                        <p className="mt-4 text-2xl font-bold text-slate-900">
                            {formatCurrency(project.spent)}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">Recorded expenses</p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-slate-500">Remaining Budget</p>
                            <span className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600">
                                <CheckCircle2 size={20} />
                            </span>
                        </div>
                        <p className="mt-4 text-2xl font-bold text-slate-900">
                            {formatCurrency(remainingBudget)}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">Budget available</p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-slate-500">Project Progress</p>
                            <span className="rounded-xl bg-violet-50 p-2.5 text-violet-600">
                                <Clock3 size={20} />
                            </span>
                        </div>
                        <p className="mt-4 text-2xl font-bold text-slate-900">
                            {project.progress}%
                        </p>
                        <p className="mt-1 text-xs text-slate-400">Overall completion</p>
                    </div>
                </div>

                {/* Progress and budget */}
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                        <h3 className="font-bold text-slate-900">Project Progress</h3>
                        <p className="mt-1 text-sm text-slate-500">
                            Current project completion status
                        </p>

                        <div className="mt-7 flex items-end justify-between">
                            <span className="text-4xl font-bold text-slate-900">
                                {project.progress}%
                            </span>
                            <span className="text-sm font-medium text-slate-500">
                                Completed
                            </span>
                        </div>

                        <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100">
                            <div
                                className="h-full rounded-full bg-blue-600 transition-all duration-500"
                                style={{
                                    width: `${Math.max(0, Math.min(project.progress, 100))}%`,
                                }}
                            />
                        </div>
                    </section>

                    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                        <h3 className="font-bold text-slate-900">Budget Utilization</h3>
                        <p className="mt-1 text-sm text-slate-500">
                            Expenses compared with the allocated budget
                        </p>

                        <div className="mt-7 flex items-end justify-between">
                            <span className="text-4xl font-bold text-slate-900">
                                {Math.round(utilization)}%
                            </span>
                            <span className="text-sm font-medium text-slate-500">
                                Utilized
                            </span>
                        </div>

                        <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100">
                            <div
                                className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                                style={{ width: `${utilization}%` }}
                            />
                        </div>
                    </section>
                </div>

                {/* Project information */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                    <h3 className="font-bold text-slate-900">Project Information</h3>
                    <p className="mt-1 text-sm text-slate-500">
                        General information and current project configuration
                    </p>

                    <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
                        <div>
                            <p className="text-xs font-medium text-slate-400">Project Name</p>
                            <p className="mt-1 font-semibold text-slate-800">{project.name}</p>
                        </div>
                        <div>
                            <p className="text-xs font-medium text-slate-400">Project Code</p>
                            <p className="mt-1 font-semibold text-slate-800">{project.code}</p>
                        </div>
                        <div>
                            <p className="text-xs font-medium text-slate-400">Client Name</p>
                            <p className="mt-1 font-semibold text-slate-800">{project.client}</p>
                        </div>
                        <div>
                            <p className="text-xs font-medium text-slate-400">Location</p>
                            <p className="mt-1 font-semibold text-slate-800">{project.location}</p>
                        </div>
                        <div>
                            <p className="text-xs font-medium text-slate-400">Project Status</p>
                            <span className={`mt-1 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[project.status]}`}>
                                {project.status}
                            </span>
                        </div>
                        <div>
                            <p className="text-xs font-medium text-slate-400">Timeline</p>
                            <p className="mt-1 flex items-center gap-2 font-semibold text-slate-800">
                                <CalendarDays size={15} className="text-blue-500" />
                                {formatDate(project.startDate)} – {formatDate(project.endDate)}
                            </p>
                        </div>
                    </div>
                </section>

                {/* Edit modal */}
                {showEdit && (
                    <div
                        className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
                        onMouseDown={(e) => {
                            if (e.target === e.currentTarget) setShowEdit(false);
                        }}
                    >
                        <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
                            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                                <div>
                                    <h2 className="text-xl font-bold text-slate-900">Edit Project</h2>
                                    <p className="mt-1 text-sm text-slate-500">
                                        Update your project information.
                                    </p>
                                </div>
                                <button
                                    onClick={() => setShowEdit(false)}
                                    className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                                    aria-label="Close modal"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <form onSubmit={handleUpdate} className="space-y-5 p-6">
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Project Name *
                                    </label>
                                    <input
                                        required
                                        value={form.name}
                                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                    />
                                </div>

                                <div className="grid gap-5 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Location *
                                        </label>
                                        <input
                                            required
                                            value={form.location}
                                            onChange={(e) => setForm({ ...form, location: e.target.value })}
                                            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Client Name
                                        </label>
                                        <input
                                            value={form.client}
                                            onChange={(e) => setForm({ ...form, client: e.target.value })}
                                            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Total Budget (BDT) *
                                    </label>
                                    <input
                                        required
                                        type="number"
                                        min="1"
                                        value={form.budget}
                                        onChange={(e) => setForm({ ...form, budget: e.target.value })}
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                    />
                                </div>

                                <div className="grid gap-5 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Start Date
                                        </label>
                                        <input
                                            type="date"
                                            value={form.startDate}
                                            onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                                            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Expected End Date
                                        </label>
                                        <input
                                            type="date"
                                            value={form.endDate}
                                            onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                                            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Project Status
                                    </label>
                                    <select
                                        value={form.status}
                                        onChange={(e) => setForm({
                                            ...form,
                                            status: e.target.value as ProjectStatus,
                                        })}
                                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                                    >
                                        <option value="Planning">Planning</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="Completed">Completed</option>
                                        <option value="On Hold">On Hold</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                                        <ImageIcon size={16} />
                                        Project Cover Image URL
                                    </label>
                                    <input
                                        type="url"
                                        value={form.image}
                                        onChange={(e) => setForm({ ...form, image: e.target.value })}
                                        placeholder="https://example.com/project-image.jpg"
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                    />
                                    {form.image && (
                                        <div className="mt-3 h-36 overflow-hidden rounded-xl border border-slate-200">
                                            <img
                                                src={form.image}
                                                alt="Project preview"
                                                onError={(e) => {
                                                    e.currentTarget.style.display = "none";
                                                }}
                                                onLoad={(e) => {
                                                    e.currentTarget.style.display = "block";
                                                }}
                                                className="h-full w-full object-cover"
                                            />
                                        </div>
                                    )}
                                </div>

                                <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                                    <button
                                        type="button"
                                        onClick={() => setShowEdit(false)}
                                        className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                                    >
                                        Save Changes
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {toast && (
                    <div className="fixed bottom-6 right-6 z-[120] flex items-center gap-3 rounded-xl bg-slate-900 px-5 py-4 text-sm font-medium text-white shadow-2xl">
                        <CheckCircle2 size={18} className="text-emerald-400" />
                        {toast}
                    </div>
                )}
            </div>
        );
    }

export default ProjectDetails;