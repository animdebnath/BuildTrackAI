import {
    useEffect,
    useMemo,
    useState,
    type FormEvent,
    type SyntheticEvent,
} from "react";
import {
    Plus, Search, SlidersHorizontal, MapPin, CalendarDays,
    Wallet, MoreHorizontal, Pencil, Trash2, X, Building2,
    CheckCircle2, Clock3, AlertCircle, ArrowUpRight,
    FolderKanban, LayoutGrid, List, Image as ImageIcon,
} from "lucide-react";
import projectService, { type ProjectApiDto } from "../services/projectService";

type ProjectStatus = "In Progress" | "Planning" | "Completed" | "On Hold";
type ViewMode = "grid" | "table";

type Project = {
    id: string;
    name: string;
    description?: string | null;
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

const API_BASE = "http://localhost:5238";

const projectImages = {
    residential: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=1000&q=85",
    commercial: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&q=85",
    healthcare: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1000&q=85",
    apartment: "https://images.unsplash.com/photo-1460317442991-0ec209397118?auto=format&fit=crop&w=1000&q=85",
    office: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1000&q=85",
};

const resolveImageUrl = (imageUrl?: string | null): string => {
    if (!imageUrl) return projectImages.residential;
    if (imageUrl.startsWith("http")) return imageUrl;
    return `${API_BASE}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
};

const mapBackendStatus = (status: string): ProjectStatus => {
    switch (status) {
        case "Active": return "In Progress";
        case "OnHold": return "On Hold";
        case "Completed": return "Completed";
        default: return "Planning";
    }
};

const mapFrontendStatus = (status: ProjectStatus): string => {
    switch (status) {
        case "In Progress": return "Active";
        case "On Hold": return "OnHold";
        case "Completed": return "Completed";
        default: return "Planning";
    }
};

const mapProject = (p: ProjectApiDto): Project => ({
    id: p.id,
    name: p.projectName,
    description: p.description ?? "",
    code: `PRJ-${p.id.slice(0, 8).toUpperCase()}`,
    location: p.location,
    client: p.clientName,
    status: mapBackendStatus(p.status),
    progress: 0,
    budget: p.estimatedBudget,
    spent: 0,
    startDate: p.startDate?.slice(0, 10) ?? "",
    endDate: p.expectedEndDate?.slice(0, 10) ?? "",
    color: "blue",
    image: resolveImageUrl(p.imageUrl),
});

const statusStyles: Record<ProjectStatus, string> = {
    "In Progress": "bg-blue-50 text-blue-700 ring-blue-600/10",
    Planning: "bg-violet-50 text-violet-700 ring-violet-600/10",
    Completed: "bg-emerald-50 text-emerald-700 ring-emerald-600/10",
    "On Hold": "bg-amber-50 text-amber-700 ring-amber-600/10",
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

const emptyForm = {
    name: "",
    location: "",
    client: "",
    budget: "",
    startDate: "",
    endDate: "",
    status: "Planning" as ProjectStatus,
    image: projectImages.residential,
};

function Projects() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");
    const [viewMode, setViewMode] = useState<ViewMode>("grid");
    const [showModal, setShowModal] = useState(false);
    const [editingProject, setEditingProject] = useState<Project | null>(null);
    const [menuId, setMenuId] = useState<string | null>(null);
    const [toast, setToast] = useState("");
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [form, setForm] = useState(emptyForm);

    useEffect(() => {
        const loadProjects = async () => {
            try {
                const data = await projectService.getAll();
                setProjects(data.map(mapProject));
            } catch (error) {
                console.error("Failed to load projects:", error);
                setToast("Failed to load projects from server.");
                window.setTimeout(() => setToast(""), 2800);
            } finally {
                setLoading(false);
            }
        };

        loadProjects();
    }, []);

    const filteredProjects = useMemo(() => {
        const query = search.toLowerCase();

        return projects.filter((project) => {
            const matchesSearch =
                project.name.toLowerCase().includes(query) ||
                project.code.toLowerCase().includes(query) ||
                project.location.toLowerCase().includes(query) ||
                project.client.toLowerCase().includes(query);

            const matchesFilter = filter === "All" || project.status === filter;

            return matchesSearch && matchesFilter;
        });
    }, [projects, search, filter]);

    const totalBudget = projects.reduce((sum, p) => sum + p.budget, 0);
    const totalSpent = projects.reduce((sum, p) => sum + p.spent, 0);

    const stats = [
        {
            label: "Total Projects",
            value: projects.length.toString().padStart(2, "0"),
            detail: "Across all locations",
            icon: Building2,
            color: "bg-blue-50 text-blue-600",
        },
        {
            label: "In Progress",
            value: projects.filter((p) => p.status === "In Progress").length.toString().padStart(2, "0"),
            detail: "Currently active",
            icon: Clock3,
            color: "bg-amber-50 text-amber-600",
        },
        {
            label: "Completed",
            value: projects.filter((p) => p.status === "Completed").length.toString().padStart(2, "0"),
            detail: "Successfully delivered",
            icon: CheckCircle2,
            color: "bg-emerald-50 text-emerald-600",
        },
        {
            label: "On Hold",
            value: projects.filter((p) => p.status === "On Hold").length.toString().padStart(2, "0"),
            detail: "Needs attention",
            icon: AlertCircle,
            color: "bg-rose-50 text-rose-600",
        },
    ];

    const resetForm = () => {
        setImageFile(null);
        setForm(emptyForm);
    };

    const openCreateModal = () => {
        setEditingProject(null);
        resetForm();
        setShowModal(true);
    };

    const openEditModal = (project: Project) => {
        setEditingProject(project);
        setImageFile(null);

        setForm({
            name: project.name,
            location: project.location,
            client: project.client,
            budget: project.budget.toString(),
            startDate: project.startDate,
            endDate: project.endDate,
            status: project.status,
            image: project.image,
        });

        setMenuId(null);
        setShowModal(true);
    };

    const showMessage = (message: string) => {
        setToast(message);
        window.setTimeout(() => setToast(""), 2800);
    };

    const refreshProjects = async () => {
        const data = await projectService.getAll();
        setProjects(data.map(mapProject));
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (
            !form.name.trim() ||
            !form.location.trim() ||
            !form.budget ||
            Number(form.budget) <= 0 ||
            !form.startDate ||
            !form.endDate
        ) {
            showMessage("Please fill in all required fields.");
            return;
        }

        if (new Date(form.endDate) < new Date(form.startDate)) {
            showMessage("Expected end date cannot be before start date.");
            return;
        }

        try {
            if (editingProject) {
                // UPDATE PROJECT
                await projectService.update(editingProject.id, {
                    projectName: form.name.trim(),
                    description: editingProject.description ?? "",
                    clientName: form.client.trim() || "Not specified",
                    location: form.location.trim(),
                    startDate: `${form.startDate}T00:00:00`,
                    expectedEndDate: `${form.endDate}T00:00:00`,
                    estimatedBudget: Number(form.budget),
                    status: mapFrontendStatus(form.status),
                });

                // UPLOAD IMAGE IF SELECTED
                if (imageFile) {
                    await projectService.uploadImage(editingProject.id, imageFile);
                }

                await refreshProjects();

                setShowModal(false);
                resetForm();
                setEditingProject(null);

                showMessage("Project updated successfully!");
                return;
            }

            // CREATE PROJECT
            const createdProject = await projectService.create({
                projectName: form.name.trim(),
                description: "",
                clientName: form.client.trim() || "Not specified",
                location: form.location.trim(),
                startDate: `${form.startDate}T00:00:00`,
                expectedEndDate: `${form.endDate}T00:00:00`,
                estimatedBudget: Number(form.budget),
            });

            // UPLOAD IMAGE IF SELECTED
            if (imageFile) {
                await projectService.uploadImage(createdProject.id, imageFile);
            }

            await refreshProjects();

            setShowModal(false);
            resetForm();

            showMessage("Project created successfully!");
        } catch (error: any) {
            console.error("Project save failed:", error);

            const message =
                error.response?.data?.message ||
                error.response?.data?.title ||
                "Failed to save project. Please try again.";

            showMessage(message);
        }
    };

    const deleteProject = async (id: string) => {
        const confirmed = window.confirm("Are you sure you want to delete this project?");

        if (!confirmed) return;

        try {
            await projectService.delete(id);

            setProjects((current) => current.filter((project) => project.id !== id));

            setMenuId(null);
            showMessage("Project deleted successfully!");
        } catch (error: any) {
            console.error("Project deletion failed:", error);

            const message =
                error.response?.data?.message ||
                error.response?.data?.title ||
                "Failed to delete project. Please try again.";

            showMessage(message);
        }
    };

    const handleImgError = (e: SyntheticEvent<HTMLImageElement>) => {
        if (e.currentTarget.src !== projectImages.residential) {
            e.currentTarget.src = projectImages.residential;
        }
    };

    const ProjectActions = ({ project }: { project: Project }) => (
        <div className="relative">
            <button
                onClick={() => setMenuId(menuId === project.id ? null : project.id)}
                className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100"
                aria-label="Project actions"
            >
                <MoreHorizontal size={20} />
            </button>

            {menuId === project.id && (
                <div className="absolute right-0 top-10 z-30 w-44 rounded-xl border border-slate-200 bg-white p-1.5 text-left shadow-xl">
                    <button
                        onClick={() => openEditModal(project)}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50"
                    >
                        <Pencil size={15} />
                        Edit Project
                    </button>
                    <button
                        onClick={() => deleteProject(project.id)}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-rose-600 hover:bg-rose-50"
                    >
                        <Trash2 size={15} />
                        Delete Project
                    </button>
                </div>
            )}
        </div>
    );

    return (
        <div
            className="bt-root min-w-0 space-y-7 pb-8"
            onClick={() => {
                if (menuId !== null) setMenuId(null);
            }}
        >
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">
                        <FolderKanban size={14} />
                        Project Management
                    </div>

                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                        Projects
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Manage, monitor and track all your construction projects.
                    </p>
                </div>

                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        openCreateModal();
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1769e0] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700"
                >
                    <Plus size={18} />
                    Create New Project
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <div
                            key={stat.label}
                            className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                        >
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                                    <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                                        {stat.value}
                                    </p>
                                    <p className="mt-1 text-xs text-slate-400">{stat.detail}</p>
                                </div>
                                <div className={`rounded-xl p-3 ${stat.color}`}>
                                    <Icon size={21} />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Financial overview */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div>
                        <p className="text-sm text-slate-500">Combined Project Budget</p>
                        <p className="mt-2 text-2xl font-bold text-slate-900">
                            {formatCurrency(totalBudget)}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                            Total allocated across all projects
                        </p>
                    </div>
                    <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                        <Wallet size={23} />
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-slate-500">Overall Budget Utilization</p>
                            <p className="mt-2 text-2xl font-bold text-slate-900">
                                {formatCurrency(totalSpent)}
                            </p>
                        </div>
                        <span className="text-sm font-bold text-blue-600">
                            {totalBudget ? Math.round((totalSpent / totalBudget) * 100) : 0}%
                        </span>
                    </div>

                    <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                        <div
                            className="h-full rounded-full bg-blue-600 transition-all"
                            style={{
                                width: `${totalBudget ? Math.min((totalSpent / totalBudget) * 100, 100) : 0}%`,
                            }}
                        />
                    </div>

                    <p className="mt-2 text-xs text-slate-400">
                        Total expenses against allocated budget
                    </p>
                </div>
            </div>

            {/* Project list section */}
            <section className="overflow-visible rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 xl:flex-row xl:items-center">
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">All Projects</h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Browse and manage your construction projects.
                        </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                        <div className="relative">
                            <Search
                                size={17}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onClick={(e) => e.stopPropagation()}
                                placeholder="Search projects..."
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-400 focus:bg-white sm:w-56"
                            />
                        </div>

                        <div className="relative">
                            <SlidersHorizontal
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />
                            <select
                                value={filter}
                                onChange={(e) => setFilter(e.target.value)}
                                onClick={(e) => e.stopPropagation()}
                                className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-8 text-sm outline-none focus:border-blue-400 sm:w-44"
                            >
                                <option value="All">All Status</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Planning">Planning</option>
                                <option value="Completed">Completed</option>
                                <option value="On Hold">On Hold</option>
                            </select>
                        </div>

                        {/* View toggle */}
                        <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setViewMode("grid");
                                }}
                                title="Card View"
                                className={`flex items-center justify-center rounded-lg p-2.5 transition ${viewMode === "grid"
                                    ? "bg-white text-blue-600 shadow-sm"
                                    : "text-slate-400 hover:text-slate-700"
                                    }`}
                            >
                                <LayoutGrid size={18} />
                            </button>

                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setViewMode("table");
                                }}
                                title="Table View"
                                className={`flex items-center justify-center rounded-lg p-2.5 transition ${viewMode === "table"
                                    ? "bg-white text-blue-600 shadow-sm"
                                    : "text-slate-400 hover:text-slate-700"
                                    }`}
                            >
                                <List size={19} />
                            </button>
                        </div>
                    </div>
                </div>

                {loading && (
                    <div className="px-6 py-16 text-center text-sm text-slate-500">
                        Loading projects from server...
                    </div>
                )}

                {/* Card View */}
                {!loading && viewMode === "grid" && (
                    <div className="grid grid-cols-1 gap-5 p-5 md:grid-cols-2 2xl:grid-cols-3">
                        {filteredProjects.map((project) => (
                            <article
                                key={project.id}
                                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-slate-200/60"
                            >
                                {/* Cover image */}
                                <div className="relative h-48 overflow-hidden bg-slate-100">
                                    <img
                                        src={project.image}
                                        alt={project.name}
                                        loading="lazy"
                                        onError={handleImgError}
                                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                                    />

                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-slate-950/10" />

                                    <div className="absolute left-4 top-4">
                                        <span className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold shadow-sm ${statusStyles[project.status]}`}>
                                            {project.status}
                                        </span>
                                    </div>

                                    <div
                                        className="absolute right-3 top-3"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        <div className="rounded-xl bg-white/90 shadow-sm backdrop-blur">
                                            <ProjectActions project={project} />
                                        </div>
                                    </div>

                                    <div className="absolute bottom-4 left-4 right-4">
                                        <p className="text-xs font-medium text-white/80">{project.code}</p>
                                        <h3 className="mt-1 text-lg font-bold text-white">{project.name}</h3>
                                    </div>
                                </div>

                                {/* Card details */}
                                <div className="space-y-4 p-5">
                                    <div className="flex items-center justify-between gap-2 text-sm">
                                        <span className="flex min-w-0 items-center gap-2 text-slate-500">
                                            <MapPin size={15} className="shrink-0 text-blue-500" />
                                            <span className="truncate">{project.location}</span>
                                        </span>
                                        <span className="shrink-0 text-xs text-slate-400">
                                            {project.client}
                                        </span>
                                    </div>

                                    <div>
                                        <div className="mb-2 flex items-center justify-between">
                                            <span className="text-xs font-semibold text-slate-600">
                                                Project Progress
                                            </span>
                                            <span className="text-sm font-bold text-blue-600">
                                                {project.progress}%
                                            </span>
                                        </div>
                                        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                                            <div
                                                className="h-full rounded-full bg-blue-600 transition-all duration-500"
                                                style={{ width: `${project.progress}%` }}
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
                                        <div>
                                            <p className="text-xs text-slate-400">Total Budget</p>
                                            <p className="mt-1 text-sm font-bold text-slate-800">
                                                {formatCurrency(project.budget)}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-slate-400">Amount Spent</p>
                                            <p className="mt-1 text-sm font-bold text-slate-800">
                                                {formatCurrency(project.spent)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                                        <div className="flex items-center gap-2 text-xs text-slate-500">
                                            <CalendarDays size={14} />
                                            Ends {formatDate(project.endDate)}
                                        </div>

                                        <button
                                            onClick={() => openEditModal(project)}
                                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 transition hover:text-blue-800"
                                        >
                                            <Pencil size={13} />
                                            Edit Details
                                        </button>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                )}

                {/* Table View */}
                {!loading && viewMode === "table" && (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[900px] text-left">
                            <thead className="bg-slate-50/80">
                                <tr className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                    <th className="px-6 py-4">Project Name</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4">Progress</th>
                                    <th className="px-6 py-4">Budget</th>
                                    <th className="px-6 py-4">Timeline</th>
                                    <th className="px-6 py-4 text-right">Action</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {filteredProjects.map((project) => (
                                    <tr key={project.id} className="transition hover:bg-slate-50/70">
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-3">
                                                <img
                                                    src={project.image}
                                                    alt={project.name}
                                                    onError={handleImgError}
                                                    className="h-14 w-16 shrink-0 rounded-xl object-cover"
                                                />
                                                <div>
                                                    <p className="font-semibold text-slate-800">{project.name}</p>
                                                    <p className="mt-1 text-xs text-slate-400">{project.code}</p>
                                                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                                                        <MapPin size={12} />
                                                        {project.location}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-6 py-5">
                                            <span className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${statusStyles[project.status]}`}>
                                                {project.status}
                                            </span>
                                        </td>

                                        <td className="px-6 py-5">
                                            <div className="w-36">
                                                <div className="mb-2 flex justify-between text-xs">
                                                    <span className="font-semibold text-slate-700">
                                                        {project.progress}%
                                                    </span>
                                                    <span className="text-slate-400">Complete</span>
                                                </div>
                                                <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                                                    <div
                                                        className="h-full rounded-full bg-blue-600"
                                                        style={{ width: `${project.progress}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-6 py-5">
                                            <p className="text-sm font-semibold text-slate-800">
                                                {formatCurrency(project.budget)}
                                            </p>
                                            <p className="mt-1 text-xs text-slate-400">
                                                Spent: {formatCurrency(project.spent)}
                                            </p>
                                        </td>

                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-2 text-sm text-slate-600">
                                                <CalendarDays size={15} className="text-slate-400" />
                                                <span>{formatDate(project.endDate)}</span>
                                            </div>
                                            <p className="mt-1 text-xs text-slate-400">Expected completion</p>
                                        </td>

                                        <td
                                            className="relative px-6 py-5 text-right"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <ProjectActions project={project} />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Empty state */}
                {!loading && filteredProjects.length === 0 && (
                    <div className="px-6 py-16 text-center">
                        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                            <Search size={22} />
                        </div>
                        <h3 className="font-semibold text-slate-800">No projects found</h3>
                        <p className="mt-1 text-sm text-slate-500">
                            Try changing your search or filter.
                        </p>
                    </div>
                )}

                <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4">
                    <p className="text-xs text-slate-500">
                        Showing {filteredProjects.length} of {projects.length} projects
                    </p>
                    <span className="flex items-center gap-1 text-xs font-medium text-blue-600">
                        Project Overview <ArrowUpRight size={14} />
                    </span>
                </div>
            </section>

            {/* Create / Edit modal */}
            {showModal && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
                    onMouseDown={(e) => {
                        if (e.target === e.currentTarget) setShowModal(false);
                    }}
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                            <div>
                                <h2 className="text-xl font-bold text-slate-900">
                                    {editingProject ? "Edit Project" : "Create New Project"}
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Enter the project information below.
                                </p>
                            </div>
                            <button
                                onClick={() => setShowModal(false)}
                                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                                aria-label="Close modal"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5 p-6">
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Project Name *
                                </label>
                                <input
                                    required
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    placeholder="e.g. Skyline Residential Tower"
                                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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
                                        placeholder="Project location"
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
                                        placeholder="Client / company"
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
                                    placeholder="e.g. 85000000"
                                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                />
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Start Date *
                                    </label>
                                    <input
                                        required
                                        type="date"
                                        value={form.startDate === "Not set" ? "" : form.startDate}
                                        onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Expected End Date *
                                    </label>
                                    <input
                                        required
                                        type="date"
                                        value={form.endDate === "Not set" ? "" : form.endDate}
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
                                    onChange={(e) => setForm({ ...form, status: e.target.value as ProjectStatus })}
                                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                                >
                                    <option value="Planning">Planning</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Completed">Completed</option>
                                    <option value="On Hold">On Hold</option>
                                </select>
                            </div>

                            {/* Project image */}
                            <div>
                                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                                    <ImageIcon size={16} />
                                    Project Cover Image
                                </label>

                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0];

                                        if (!file) return;

                                        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

                                        if (!allowedTypes.includes(file.type)) {
                                            showMessage("Only JPG, PNG and WebP images are allowed.");
                                            e.target.value = "";
                                            return;
                                        }

                                        if (file.size > 5 * 1024 * 1024) {
                                            showMessage("Image size must not exceed 5 MB.");
                                            e.target.value = "";
                                            return;
                                        }

                                        setImageFile(file);

                                        setForm((current) => ({
                                            ...current,
                                            image: URL.createObjectURL(file),
                                        }));
                                    }}
                                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
                                />

                                {form.image && (
                                    <div className="mt-3 h-36 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                                        <img
                                            src={form.image}
                                            alt="Project preview"
                                            className="h-full w-full object-cover"
                                        />
                                    </div>
                                )}

                                <p className="mt-2 text-xs text-slate-400">
                                    JPG, PNG or WebP. Maximum file size: 5 MB.
                                </p>
                            </div>

                            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
                                >
                                    {editingProject ? "Save Changes" : "Create Project"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Toast */}
            {toast && (
                <div className="fixed bottom-6 right-6 z-[120] flex items-center gap-3 rounded-xl bg-slate-900 px-5 py-4 text-sm font-medium text-white shadow-2xl">
                    <CheckCircle2 size={18} className="text-emerald-400" />
                    {toast}
                </div>
            )}
        </div>
    );
}

export default Projects;