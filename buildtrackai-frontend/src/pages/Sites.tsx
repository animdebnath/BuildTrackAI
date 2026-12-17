
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
    Plus, Search, MapPin, Building2, HardHat,
    CheckCircle2, PauseCircle, Pencil,
    Trash2, X, LayoutGrid, List, CalendarDays,
    Loader2, RefreshCw
} from "lucide-react";

import siteService, {
    type SiteApiDto,
    type CreateSiteRequest,
    type UpdateSiteRequest
} from "../services/siteService";

import projectService, {
    type ProjectApiDto
} from "../services/projectService";

import projectMemberService, {
    type ProjectMemberApiDto
} from "../services/projectMemberService";

// ==============================
// Types
// ==============================

type SiteStatus =
    | "Planning"
    | "Active"
    | "Completed"
    | "On Hold"
    | "Cancelled";

type Site = {
    id: string;
    projectId: string;
    name: string;
    location: string;
    project: string;
    manager: string;
    managerId: string;
    status: SiteStatus;
    startDate: string;
    endDate: string;
    description: string;
};

type ProjectOption = {
    id: string;
    name: string;
};

// ==============================
// Status Mapping
// ==============================

const mapSiteStatus = (status: string): SiteStatus => {
    switch (status) {
        case "Active":
            return "Active";
        case "Completed":
            return "Completed";
        case "OnHold":
            return "On Hold";
        case "Cancelled":
            return "Cancelled";
        default:
            return "Planning";
    }
};

const mapBackendStatus = (status: SiteStatus): string => {
    switch (status) {
        case "On Hold":
            return "OnHold";
        default:
            return status;
    }
};

// ==============================
// API DTO Mapping
// ==============================

const mapSite = (data: SiteApiDto): Site => ({
    id: data.id,
    projectId: data.projectId,
    name: data.siteName,
    location: data.location,
    project: data.projectName,
    manager: data.siteManagerName || "",
    managerId: data.siteManagerId || "",
    status: mapSiteStatus(data.status),
    startDate: data.startDate?.slice(0, 10) || "",
    endDate: data.expectedEndDate?.slice(0, 10) || "",
    description: data.description || ""
});

// ==============================
// Styles
// ==============================

const statusStyle: Record<SiteStatus, string> = {
    Planning: "bg-slate-100 text-slate-700",
    Active: "bg-blue-50 text-blue-700",
    Completed: "bg-emerald-50 text-emerald-700",
    "On Hold": "bg-amber-50 text-amber-700",
    Cancelled: "bg-red-50 text-red-700"
};

// ==============================
// Empty Form
// ==============================

const emptyForm = {
    name: "",
    location: "",
    projectId: "",
    managerId: "",
    status: "Planning" as SiteStatus,
    startDate: "",
    endDate: "",
    description: ""
};

// ==============================
// Component
// ==============================

export default function Sites() {

    const [sites, setSites] = useState<Site[]>([]);
    const [projects, setProjects] = useState<ProjectOption[]>([]);
    const [members, setMembers] = useState<ProjectMemberApiDto[]>([]);

    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState("");

    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");
    const [view, setView] = useState<"grid" | "table">("grid");

    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [form, setForm] = useState(emptyForm);

    const [deleteId, setDeleteId] = useState<string | null>(null);

    // ==============================
    // Toast Message
    // ==============================

    function showMessage(message: string) {
        setToast(message);

        window.setTimeout(() => {
            setToast("");
        }, 3000);
    }

    // ==============================
    // Load Projects and Sites
    // ==============================

    async function loadData() {
        try {
            setLoading(true);
            setLoadError("");

            const projectData = await projectService.getAll();

            const projectOptions = projectData.map(
                (project: ProjectApiDto) => ({
                    id: project.id,
                    name: project.projectName
                })
            );

            setProjects(projectOptions);

            if (projectData.length === 0) {
                setSites([]);
                return;
            }

            const results = await Promise.allSettled(
                projectData.map(project =>
                    siteService.getByProject(project.id)
                )
            );

            const loadedSites = results.flatMap(result =>
                result.status === "fulfilled"
                    ? result.value.map(mapSite)
                    : []
            );

            setSites(loadedSites);

            if (results.every(result => result.status === "rejected")) {
                setLoadError(
                    "Unable to load sites. Please check your access."
                );
            }

        } catch (error) {
            console.error("Failed to load sites:", error);
            setLoadError("Unable to load projects and sites.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadData();
    }, []);

    // ==============================
    // Refresh Sites
    // ==============================

    async function refreshSites() {
        const results = await Promise.allSettled(
            projects.map(project =>
                siteService.getByProject(project.id)
            )
        );

        const loadedSites = results.flatMap(result =>
            result.status === "fulfilled"
                ? result.value.map(mapSite)
                : []
        );

        setSites(loadedSites);
    }

    // ==============================
    // Load Project Members
    // ==============================

    useEffect(() => {
        if (!form.projectId) {
            setMembers([]);
            return;
        }

        let cancelled = false;

        const loadMembers = async () => {
            try {
                const data = await projectMemberService.getByProject(
                    form.projectId
                );

                if (!cancelled) {
                    setMembers(data);
                }

            } catch (error) {
                console.error("Failed to load project members:", error);

                if (!cancelled) {
                    setMembers([]);
                }
            }
        };

        loadMembers();

        return () => {
            cancelled = true;
        };

    }, [form.projectId]);

    // ==============================
    // Statistics
    // ==============================

    const stats = useMemo(() => ({
        total: sites.length,
        active: sites.filter(
            site => site.status === "Active"
        ).length,
        completed: sites.filter(
            site => site.status === "Completed"
        ).length,
        onHold: sites.filter(
            site => site.status === "On Hold"
        ).length
    }), [sites]);

    // ==============================
    // Search and Filter
    // ==============================

    const filteredSites = useMemo(() => {

        return sites.filter(site => {

            const matchesSearch =
                `${site.name} ${site.location} ${site.project} ${site.manager}`
                    .toLowerCase()
                    .includes(search.toLowerCase());

            const matchesFilter =
                filter === "All" || site.status === filter;

            return matchesSearch && matchesFilter;
        });

    }, [sites, search, filter]);

    // ==============================
    // Create Site Modal
    // ==============================

    function openCreate() {

        setEditingId(null);

        setForm({
            ...emptyForm,
            projectId: projects[0]?.id || ""
        });

        setShowModal(true);
    }

    // ==============================
    // Edit Site Modal
    // ==============================

    function openEdit(site: Site) {

        setEditingId(site.id);

        setForm({
            name: site.name,
            location: site.location,
            projectId: site.projectId,
            managerId: site.managerId,
            status: site.status,
            startDate: site.startDate,
            endDate: site.endDate,
            description: site.description
        });

        setShowModal(true);
    }

    // ==============================
    // Close Modal
    // ==============================

    function closeModal() {
        if (saving) return;

        setShowModal(false);
        setEditingId(null);
        setForm(emptyForm);
    }

    // ==============================
    // Create / Update Site
    // ==============================

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {

        e.preventDefault();

        if (saving) return;

        if (
            !form.name.trim() ||
            !form.location.trim() ||
            !form.projectId ||
            !form.startDate ||
            !form.endDate
        ) {
            showMessage("Please complete all required fields.");
            return;
        }

        if (form.endDate < form.startDate) {
            showMessage("Expected end date cannot be before start date.");
            return;
        }

        try {
            setSaving(true);

            if (editingId) {

                const updateData: UpdateSiteRequest = {
                    siteName: form.name.trim(),
                    location: form.location.trim(),
                    description: form.description.trim() || undefined,
                    siteManagerId: form.managerId || undefined,
                    startDate: form.startDate,
                    expectedEndDate: form.endDate,
                    status: mapBackendStatus(form.status)
                };

                await siteService.update(editingId, updateData);

                showMessage("Site updated successfully.");

            } else {

                const createData: CreateSiteRequest = {
                    projectId: form.projectId,
                    siteName: form.name.trim(),
                    location: form.location.trim(),
                    description: form.description.trim() || undefined,
                    siteManagerId: form.managerId || undefined,
                    startDate: form.startDate,
                    expectedEndDate: form.endDate
                };

                await siteService.create(createData);

                showMessage("New site created successfully.");
            }

            await refreshSites();

            setShowModal(false);
            setEditingId(null);
            setForm(emptyForm);

        } catch (error) {
            console.error("Site save failed:", error);
            showMessage("Failed to save site. Please try again.");
        } finally {
            setSaving(false);
        }
    }

    // ==============================
    // Delete Site
    // ==============================

    async function confirmDelete() {

        if (!deleteId || saving) return;

        try {
            setSaving(true);

            await siteService.delete(deleteId);

            await refreshSites();

            setDeleteId(null);

            showMessage("Site deleted successfully.");

        } catch (error) {
            console.error("Site deletion failed:", error);
            showMessage("Failed to delete site. Please try again.");
        } finally {
            setSaving(false);
        }
    }

    // ==============================
    // Statistics Cards
    // ==============================

    const statsCards = [
        {
            label: "Total Sites",
            value: stats.total,
            icon: Building2,
            color: "bg-blue-50 text-blue-600"
        },
        {
            label: "Active Sites",
            value: stats.active,
            icon: HardHat,
            color: "bg-indigo-50 text-indigo-600"
        },
        {
            label: "Completed Sites",
            value: stats.completed,
            icon: CheckCircle2,
            color: "bg-emerald-50 text-emerald-600"
        },
        {
            label: "On Hold",
            value: stats.onHold,
            icon: PauseCircle,
            color: "bg-amber-50 text-amber-600"
        }
    ];

    // ==============================
    // UI
    // ==============================

    return (
        <div className="w-full min-w-0 space-y-6">

            {/* Toast */}
            {toast && (
                <div className="fixed right-5 top-20 z-[100] rounded-xl bg-slate-900 px-5 py-3 text-sm font-medium text-white shadow-xl">
                    {toast}
                </div>
            )}

            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Sites Management
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Manage construction sites and monitor their status.
                    </p>
                </div>

                <button
                    onClick={openCreate}
                    disabled={projects.length === 0 || loading}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <Plus size={18} />
                    Add New Site
                </button>

            </div>

            {/* Loading */}
            {loading && (
                <div className="flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white p-10 text-slate-500">
                    <Loader2 size={22} className="animate-spin" />
                    <span className="text-sm font-medium">
                        Loading construction sites...
                    </span>
                </div>
            )}

            {/* Error */}
            {!loading && loadError && (
                <div className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-red-700">
                        {loadError}
                    </p>

                    <button
                        onClick={loadData}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                    >
                        <RefreshCw size={15} />
                        Retry
                    </button>
                </div>
            )}

            {!loading && !loadError && (
                <>

                    {/* Statistics */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                        {statsCards.map(item => {
                            const Icon = item.icon;

                            return (
                                <div
                                    key={item.label}
                                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                                >
                                    <div className="flex items-center justify-between">

                                        <div>
                                            <p className="text-sm text-slate-500">
                                                {item.label}
                                            </p>

                                            <h2 className="mt-2 text-3xl font-bold text-slate-900">
                                                {item.value}
                                            </h2>
                                        </div>

                                        <div className={`rounded-xl p-3 ${item.color}`}>
                                            <Icon size={22} />
                                        </div>

                                    </div>
                                </div>
                            );
                        })}

                    </div>

                    {/* Search and Filters */}
                    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">

                        <div className="relative flex-1">
                            <Search
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                size={18}
                            />

                            <input
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="Search sites, projects, locations..."
                                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
                            />
                        </div>

                        <div className="flex flex-wrap items-center gap-2">

                            <select
                                value={filter}
                                onChange={e => setFilter(e.target.value)}
                                className="rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
                            >
                                <option value="All">All Status</option>
                                <option value="Planning">Planning</option>
                                <option value="Active">Active</option>
                                <option value="Completed">Completed</option>
                                <option value="On Hold">On Hold</option>
                                <option value="Cancelled">Cancelled</option>
                            </select>

                            <div className="flex rounded-xl border border-slate-200 p-1">

                                <button
                                    onClick={() => setView("grid")}
                                    className={`rounded-lg p-2 ${view === "grid" ? "bg-blue-50 text-blue-600" : "text-slate-400"}`}
                                    title="Grid view"
                                >
                                    <LayoutGrid size={19} />
                                </button>

                                <button
                                    onClick={() => setView("table")}
                                    className={`rounded-lg p-2 ${view === "table" ? "bg-blue-50 text-blue-600" : "text-slate-400"}`}
                                    title="Table view"
                                >
                                    <List size={19} />
                                </button>

                            </div>

                        </div>
                    </div>

                    {/* Site Cards */}
                    {view === "grid" && (
                        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 2xl:grid-cols-3">

                            {filteredSites.map(site => (

                                <div
                                    key={site.id}
                                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                                >

                                    <div className="flex items-start justify-between border-b border-slate-100 p-5">

                                        <div className="flex min-w-0 gap-3">

                                            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                                                <Building2 size={23} />
                                            </div>

                                            <div className="min-w-0">

                                                <h3 className="truncate font-bold text-slate-900">
                                                    {site.name}
                                                </h3>

                                                <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
                                                    <MapPin size={14} />
                                                    {site.location}
                                                </p>

                                            </div>
                                        </div>

                                        <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${statusStyle[site.status]}`}>
                                            {site.status}
                                        </span>

                                    </div>

                                    <div className="space-y-4 p-5">

                                        <div>
                                            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                                                Related Project
                                            </p>

                                            <p className="mt-1 text-sm font-semibold text-slate-800">
                                                {site.project || "Not assigned"}
                                            </p>
                                        </div>

                                        <div className="flex items-center justify-between gap-3">

                                            <div>
                                                <p className="text-xs text-slate-400">
                                                    Site Manager
                                                </p>

                                                <p className="mt-1 text-sm font-medium text-slate-700">
                                                    {site.manager || "Not assigned"}
                                                </p>
                                            </div>

                                            <div className="text-right">
                                                <p className="text-xs text-slate-400">
                                                    Timeline
                                                </p>

                                                <p className="mt-1 text-sm font-medium text-slate-700">
                                                    {site.startDate || "Not set"}
                                                </p>
                                            </div>

                                        </div>

                                        <div className="flex items-center justify-between border-t border-slate-100 pt-4">

                                            <span className="flex items-center gap-1 text-xs text-slate-400">
                                                <CalendarDays size={14} />
                                                End: {site.endDate || "Not set"}
                                            </span>

                                            <div className="flex gap-2">

                                                <button
                                                    onClick={() => openEdit(site)}
                                                    className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                                                    title="Edit site"
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                <button
                                                    onClick={() => setDeleteId(site.id)}
                                                    className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                                                    title="Delete site"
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

                    {/* Table View */}
                    {view === "table" && (
                        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">

                            <table className="w-full min-w-[850px] text-left text-sm">

                                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                    <tr>
                                        <th className="px-5 py-4">Site Name</th>
                                        <th className="px-5 py-4">Location</th>
                                        <th className="px-5 py-4">Project</th>
                                        <th className="px-5 py-4">Manager</th>
                                        <th className="px-5 py-4">Status</th>
                                        <th className="px-5 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">

                                    {filteredSites.map(site => (

                                        <tr
                                            key={site.id}
                                            className="hover:bg-slate-50"
                                        >
                                            <td className="px-5 py-4 font-semibold text-slate-800">
                                                {site.name}
                                            </td>

                                            <td className="px-5 py-4 text-slate-500">
                                                {site.location}
                                            </td>

                                            <td className="px-5 py-4 text-slate-500">
                                                {site.project}
                                            </td>

                                            <td className="px-5 py-4 text-slate-500">
                                                {site.manager || "Not assigned"}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle[site.status]}`}>
                                                    {site.status}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">

                                                <div className="flex justify-end gap-2">

                                                    <button
                                                        onClick={() => openEdit(site)}
                                                        className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                                                        title="Edit site"
                                                    >
                                                        <Pencil size={16} />
                                                    </button>

                                                    <button
                                                        onClick={() => setDeleteId(site.id)}
                                                        className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                                                        title="Delete site"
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
                    )}

                    {/* Empty State */}
                    {filteredSites.length === 0 && (
                        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">

                            <Building2
                                className="mx-auto text-slate-300"
                                size={38}
                            />

                            <h3 className="mt-3 font-semibold text-slate-800">
                                No sites found
                            </h3>

                            <p className="mt-1 text-sm text-slate-500">
                                Try changing your search or add a new site.
                            </p>

                        </div>
                    )}

                </>
            )}

            {/* ============================== */}
            {/* Create / Edit Modal */}
            {/* ============================== */}

            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">

                    <div className="my-auto w-full max-w-2xl rounded-2xl bg-white shadow-2xl">

                        {/* Modal Header */}
                        <div className="flex items-center justify-between border-b border-slate-100 p-5">

                            <div>
                                <h2 className="text-xl font-bold text-slate-900">
                                    {editingId ? "Edit Site" : "Create New Site"}
                                </h2>

                                <p className="mt-1 text-sm text-slate-500">
                                    Enter the construction site information.
                                </p>
                            </div>

                            <button
                                onClick={closeModal}
                                disabled={saving}
                                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 disabled:opacity-50"
                            >
                                <X size={20} />
                            </button>

                        </div>

                        {/* Modal Form */}
                        <form
                            onSubmit={handleSubmit}
                            className="space-y-4 p-5"
                        >

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                                {/* Site Name */}
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                        Site Name *
                                    </label>

                                    <input
                                        required
                                        maxLength={150}
                                        value={form.name}
                                        onChange={e =>
                                            setForm({
                                                ...form,
                                                name: e.target.value
                                            })
                                        }
                                        placeholder="Enter site name"
                                        className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
                                    />
                                </div>

                                {/* Location */}
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                        Location *
                                    </label>

                                    <input
                                        required
                                        maxLength={500}
                                        value={form.location}
                                        onChange={e =>
                                            setForm({
                                                ...form,
                                                location: e.target.value
                                            })
                                        }
                                        placeholder="e.g. Uttara, Dhaka"
                                        className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
                                    />
                                </div>

                                {/* Related Project */}
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                        Related Project *
                                    </label>

                                    <select
                                        required
                                        value={form.projectId}
                                        disabled={!!editingId}
                                        onChange={e =>
                                            setForm({
                                                ...form,
                                                projectId: e.target.value,
                                                managerId: ""
                                            })
                                        }
                                        className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500 disabled:bg-slate-100 disabled:text-slate-500"
                                    >
                                        <option value="">
                                            Select a project
                                        </option>

                                        {projects.map(project => (
                                            <option
                                                key={project.id}
                                                value={project.id}
                                            >
                                                {project.name}
                                            </option>
                                        ))}
                                    </select>

                                    {editingId && (
                                        <p className="mt-1 text-xs text-slate-400">
                                            Project cannot be changed while editing.
                                        </p>
                                    )}
                                </div>

                                {/* Site Manager */}
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                        Site Manager
                                    </label>

                                    <select
                                        value={form.managerId}
                                        onChange={e =>
                                            setForm({
                                                ...form,
                                                managerId: e.target.value
                                            })
                                        }
                                        className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
                                    >
                                        <option value="">
                                            Unassigned
                                        </option>

                                        {members.map(member => (
                                            <option
                                                key={member.userId}
                                                value={member.userId}
                                            >
                                                {member.fullName}
                                            </option>
                                        ))}
                                    </select>

                                    {form.projectId && members.length === 0 && (
                                        <p className="mt-1 text-xs text-slate-400">
                                            No project members available.
                                        </p>
                                    )}
                                </div>

                                {/* Status */}
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                        Status
                                    </label>

                                    <select
                                        value={form.status}
                                        onChange={e =>
                                            setForm({
                                                ...form,
                                                status: e.target.value as SiteStatus
                                            })
                                        }
                                        className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
                                    >
                                        <option value="Planning">Planning</option>
                                        <option value="Active">Active</option>
                                        <option value="Completed">Completed</option>
                                        <option value="On Hold">On Hold</option>
                                        <option value="Cancelled">Cancelled</option>
                                    </select>
                                </div>

                                {/* Start Date */}
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                        Start Date *
                                    </label>

                                    <input
                                        required
                                        type="date"
                                        value={form.startDate}
                                        onChange={e =>
                                            setForm({
                                                ...form,
                                                startDate: e.target.value
                                            })
                                        }
                                        className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
                                    />
                                </div>

                                {/* Expected End Date */}
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                        Expected End Date *
                                    </label>

                                    <input
                                        required
                                        type="date"
                                        min={form.startDate || undefined}
                                        value={form.endDate}
                                        onChange={e =>
                                            setForm({
                                                ...form,
                                                endDate: e.target.value
                                            })
                                        }
                                        className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
                                    />
                                </div>

                            </div>

                            {/* Description */}
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                    Description
                                </label>

                                <textarea
                                    rows={3}
                                    maxLength={1000}
                                    value={form.description}
                                    onChange={e =>
                                        setForm({
                                            ...form,
                                            description: e.target.value
                                        })
                                    }
                                    placeholder="Describe this construction site..."
                                    className="w-full resize-none rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
                                />
                            </div>

                            {/* Form Actions */}
                            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">

                                <button
                                    type="button"
                                    onClick={closeModal}
                                    disabled={saving}
                                    className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving || projects.length === 0}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {saving && (
                                        <Loader2 size={16} className="animate-spin" />
                                    )}

                                    {saving
                                        ? "Saving..."
                                        : editingId
                                            ? "Save Changes"
                                            : "Create Site"
                                    }
                                </button>

                            </div>

                        </form>

                    </div>
                </div>
            )}

            {/* ============================== */}
            {/* Delete Confirmation */}
            {/* ============================== */}

            {deleteId && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4">

                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">

                        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
                            <Trash2 size={22} />
                        </div>

                        <h3 className="text-lg font-bold text-slate-900">
                            Delete this site?
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">
                            This action cannot be undone. The site will be permanently removed from your project database.
                        </p>

                        <div className="mt-6 flex justify-end gap-3">

                            <button
                                onClick={() => setDeleteId(null)}
                                disabled={saving}
                                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={confirmDelete}
                                disabled={saving}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                            >
                                {saving && (
                                    <Loader2 size={15} className="animate-spin" />
                                )}

                                {saving ? "Deleting..." : "Delete Site"}
                            </button>

                        </div>

                    </div>
                </div>
            )}

        </div>
    );
}
