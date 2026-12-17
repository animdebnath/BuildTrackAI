
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
    Plus, Search, ClipboardList, Clock, CheckCircle2,
    XCircle, Package, Truck, Pencil, Trash2, X,
    Building2, CalendarDays, AlertTriangle
} from "lucide-react";

type Project = {
    id: number;
    name: string;
    code?: string;
};

type Material = {
    id: string;
    projectId: number | null;
    name: string;
    category: string;
    unit: string;
    quantity: number;
    minStock: number;
    unitPrice: number;
    supplier: string;
};

type RequestStatus = "Pending" | "Approved" | "Rejected" | "Delivered";
type Priority = "Low" | "Medium" | "High" | "Urgent";

type MaterialRequest = {
    id: string;
    projectId: number;
    materialId: string;
    materialName: string;
    quantity: number;
    unit: string;
    priority: Priority;
    requiredDate: string;
    reason: string;
    status: RequestStatus;
    requestedBy: string;
    createdAt: string;
};

type RequestForm = {
    projectId: string;
    materialId: string;
    quantity: number;
    priority: Priority;
    requiredDate: string;
    reason: string;
};

const REQUEST_KEY = "buildtrackai_material_requests";
const MATERIAL_KEY = "buildtrackai_materials";
const PROJECT_KEY = "buildtrackai_projects";

const emptyForm: RequestForm = {
    projectId: "",
    materialId: "",
    quantity: 1,
    priority: "Medium",
    requiredDate: "",
    reason: ""
};

function loadProjects(): Project[] {
    try {
        const saved = localStorage.getItem(PROJECT_KEY);
        if (!saved) return [];

        const parsed = JSON.parse(saved);
        if (!Array.isArray(parsed)) return [];

        return parsed
            .filter((p: any) => p && Number.isFinite(Number(p.id)) && p.name)
            .map((p: any) => ({ ...p, id: Number(p.id) }));
    } catch {
        return [];
    }
}

function loadMaterials(): Material[] {
    try {
        const saved = localStorage.getItem(MATERIAL_KEY);
        if (!saved) return [];

        const parsed = JSON.parse(saved);
        if (!Array.isArray(parsed)) return [];

        return parsed.map((m: any) => ({
            ...m,
            projectId: m.projectId === null || m.projectId === undefined
                ? null
                : Number(m.projectId),
            quantity: Math.max(0, Number(m.quantity) || 0),
            minStock: Math.max(0, Number(m.minStock) || 0),
            unitPrice: Math.max(0, Number(m.unitPrice) || 0)
        }));
    } catch {
        return [];
    }
}

function loadRequests(): MaterialRequest[] {
    try {
        const saved = localStorage.getItem(REQUEST_KEY);
        if (!saved) return [];

        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function statusStyle(status: RequestStatus) {
    switch (status) {
        case "Pending":
            return "bg-amber-50 text-amber-700";
        case "Approved":
            return "bg-blue-50 text-blue-700";
        case "Rejected":
            return "bg-red-50 text-red-700";
        case "Delivered":
            return "bg-emerald-50 text-emerald-700";
    }
}

function priorityStyle(priority: Priority) {
    switch (priority) {
        case "Urgent":
            return "bg-red-50 text-red-700";
        case "High":
            return "bg-orange-50 text-orange-700";
        case "Medium":
            return "bg-blue-50 text-blue-700";
        case "Low":
            return "bg-slate-100 text-slate-600";
    }
}

export default function MaterialRequests() {
    const [projects] = useState<Project[]>(loadProjects);
    const [materials, setMaterials] = useState<Material[]>(loadMaterials);
    const [requests, setRequests] = useState<MaterialRequest[]>(loadRequests);

    const [search, setSearch] = useState("");
    const [projectFilter, setProjectFilter] = useState("All");
    const [statusFilter, setStatusFilter] = useState("All");
    const [priorityFilter, setPriorityFilter] = useState("All");

    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [deleteId, setDeleteId] = useState<string | null>(null);

    const [form, setForm] = useState<RequestForm>(emptyForm);
    const [toast, setToast] = useState("");

    useEffect(() => {
        localStorage.setItem(REQUEST_KEY, JSON.stringify(requests));
    }, [requests]);

    useEffect(() => {
        localStorage.setItem(MATERIAL_KEY, JSON.stringify(materials));
    }, [materials]);

    function notify(message: string) {
        setToast(message);
        window.setTimeout(() => setToast(""), 3000);
    }

    function getProjectName(projectId: number) {
        return projects.find(p => p.id === projectId)?.name ?? "Unknown Project";
    }

    

    const availableMaterials = useMemo(() => {
        if (!form.projectId) return [];

        return materials.filter(
            m => m.projectId === Number(form.projectId)
        );
    }, [materials, form.projectId]);

    const filteredRequests = useMemo(() => {
        return requests.filter(request => {
            const projectName = getProjectName(request.projectId);

            const searchMatch = [
                request.materialName,
                projectName,
                request.reason,
                request.requestedBy
            ].join(" ").toLowerCase().includes(search.toLowerCase());

            const projectMatch =
                projectFilter === "All" ||
                String(request.projectId) === projectFilter;

            const statusMatch =
                statusFilter === "All" || request.status === statusFilter;

            const priorityMatch =
                priorityFilter === "All" || request.priority === priorityFilter;

            return searchMatch && projectMatch && statusMatch && priorityMatch;
        });
    }, [requests, search, projectFilter, statusFilter, priorityFilter, projects]);

    const stats = useMemo(() => ({
        total: requests.length,
        pending: requests.filter(r => r.status === "Pending").length,
        approved: requests.filter(r => r.status === "Approved").length,
        delivered: requests.filter(r => r.status === "Delivered").length,
        rejected: requests.filter(r => r.status === "Rejected").length
    }), [requests]);

    function openCreate() {
        if (projects.length === 0) {
            notify("Create a project before making a material request.");
            return;
        }

        if (materials.length === 0) {
            notify("Add materials in Materials Management first.");
            return;
        }

        const defaultProjectId =
            projectFilter !== "All"
                ? projectFilter
                : String(projects[0].id);

        setEditingId(null);
        setForm({
            ...emptyForm,
            projectId: defaultProjectId
        });
        setShowModal(true);
    }

    function openEdit(request: MaterialRequest) {
        if (request.status !== "Pending") {
            notify("Only pending requests can be edited.");
            return;
        }

        setEditingId(request.id);
        setForm({
            projectId: String(request.projectId),
            materialId: request.materialId,
            quantity: request.quantity,
            priority: request.priority,
            requiredDate: request.requiredDate,
            reason: request.reason
        });
        setShowModal(true);
    }

    function handleProjectChange(projectId: string) {
        setForm(prev => ({
            ...prev,
            projectId,
            materialId: ""
        }));
    }

    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        const selectedMaterial = materials.find(
            m => m.id === form.materialId &&
                m.projectId === Number(form.projectId)
        );

        if (!selectedMaterial) {
            notify("Please select a valid material for this project.");
            return;
        }

        if (form.quantity <= 0) {
            notify("Quantity must be greater than zero.");
            return;
        }

        if (!form.requiredDate) {
            notify("Please select a required date.");
            return;
        }

        const request: MaterialRequest = {
            id: editingId ?? crypto.randomUUID(),
            projectId: Number(form.projectId),
            materialId: selectedMaterial.id,
            materialName: selectedMaterial.name,
            quantity: Number(form.quantity),
            unit: selectedMaterial.unit,
            priority: form.priority,
            requiredDate: form.requiredDate,
            reason: form.reason.trim(),
            status: "Pending",
            requestedBy: "Project Team",
            createdAt: new Date().toISOString()
        };

        if (editingId) {
            setRequests(prev => prev.map(r => {
                if (r.id !== editingId) return r;

                return {
                    ...request,
                    status: r.status,
                    requestedBy: r.requestedBy,
                    createdAt: r.createdAt
                };
            }));
            notify("Material request updated.");
        } else {
            setRequests(prev => [request, ...prev]);
            notify("Material request created successfully.");
        }

        setShowModal(false);
        setEditingId(null);
        setForm(emptyForm);
    }

    function updateStatus(id: string, status: RequestStatus) {
        const request = requests.find(r => r.id === id);
        if (!request) return;

        if (request.status === "Delivered") {
            notify("This request has already been delivered.");
            return;
        }

        if (request.status === "Rejected") {
            notify("Rejected requests cannot be changed.");
            return;
        }

        if (status === "Delivered" && request.status !== "Approved") {
            notify("Approve the request before marking it as delivered.");
            return;
        }

        if (status === "Delivered") {
            const material = materials.find(
                m => m.id === request.materialId &&
                    m.projectId === request.projectId
            );

            if (!material) {
                notify("The requested material was not found in this project inventory.");
                return;
            }

            if (material.quantity < request.quantity) {
                notify(
                    `Insufficient stock. Available: ${material.quantity} ${material.unit}.`
                );
                return;
            }

            const updatedMaterials = materials.map(m =>
                m.id === material.id
                    ? { ...m, quantity: m.quantity - request.quantity }
                    : m
            );

            localStorage.setItem(
                MATERIAL_KEY,
                JSON.stringify(updatedMaterials)
            );
            setMaterials(updatedMaterials);
        }

        setRequests(prev => prev.map(r =>
            r.id === id ? { ...r, status } : r
        ));

        if (status === "Approved") notify("Request approved.");
        if (status === "Rejected") notify("Request rejected.");
        if (status === "Delivered") notify("Delivered! Project inventory has been updated.");
    }

    function confirmDelete() {
        if (!deleteId) return;

        const request = requests.find(r => r.id === deleteId);

        if (request?.status === "Delivered") {
            notify("Delivered requests cannot be deleted.");
            setDeleteId(null);
            return;
        }

        setRequests(prev => prev.filter(r => r.id !== deleteId));
        setDeleteId(null);
        notify("Request deleted.");
    }

    const statCards = [
        {
            label: "Total Requests",
            value: stats.total,
            icon: ClipboardList,
            color: "bg-blue-50 text-blue-600"
        },
        {
            label: "Pending",
            value: stats.pending,
            icon: Clock,
            color: "bg-amber-50 text-amber-600"
        },
        {
            label: "Approved",
            value: stats.approved,
            icon: CheckCircle2,
            color: "bg-indigo-50 text-indigo-600"
        },
        {
            label: "Delivered",
            value: stats.delivered,
            icon: Truck,
            color: "bg-emerald-50 text-emerald-600"
        }
    ];

    return (
        <div className="w-full min-w-0 space-y-6 pb-8">

            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-600">
                        <ClipboardList size={15} />
                        Procurement Management
                    </div>

                    <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                        Material Requests
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Request, review and track construction materials for each project.
                    </p>
                </div>

                <button
                    onClick={openCreate}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
                >
                    <Plus size={18} />
                    Create Request
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {statCards.map(item => {
                    const Icon = item.icon;

                    return (
                        <div
                            key={item.label}
                            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                        >
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <p className="text-sm text-slate-500">{item.label}</p>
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

            {/* Workflow guide */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="mb-4 flex items-center gap-2">
                    <Package size={19} className="text-blue-600" />
                    <h2 className="font-bold text-slate-900">Request Workflow</h2>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                    {[
                        { name: "Pending", description: "Request submitted", color: "bg-amber-50 text-amber-700", icon: Clock },
                        { name: "Approved", description: "Manager approved", color: "bg-blue-50 text-blue-700", icon: CheckCircle2 },
                        { name: "Delivered", description: "Stock deducted", color: "bg-emerald-50 text-emerald-700", icon: Truck },
                        { name: "Rejected", description: "Request declined", color: "bg-red-50 text-red-700", icon: XCircle }
                    ].map(step => {
                        const Icon = step.icon;

                        return (
                            <div key={step.name} className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                                <div className={`rounded-lg p-2 ${step.color}`}>
                                    <Icon size={18} />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-slate-800">{step.name}</p>
                                    <p className="text-xs text-slate-500">{step.description}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 lg:flex-row">
                <div className="relative flex-1">
                    <Search
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Search material, project or reason..."
                        className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
                    />
                </div>

                <select
                    value={projectFilter}
                    onChange={e => setProjectFilter(e.target.value)}
                    className="rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
                >
                    <option value="All">All Projects</option>
                    {projects.map(project => (
                        <option key={project.id} value={String(project.id)}>
                            {project.name}
                        </option>
                    ))}
                </select>

                <select
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value)}
                    className="rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
                >
                    <option value="All">All Status</option>
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                    <option value="Delivered">Delivered</option>
                </select>

                <select
                    value={priorityFilter}
                    onChange={e => setPriorityFilter(e.target.value)}
                    className="rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
                >
                    <option value="All">All Priorities</option>
                    <option value="Urgent">Urgent</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                </select>
            </div>

            {/* Request cards */}
            <div className="space-y-4">
                {filteredRequests.map(request => {
                    const status = statusStyle(request.status);
                    const priority = priorityStyle(request.priority);

                    return (
                        <div
                            key={request.id}
                            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
                        >
                            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h3 className="text-lg font-bold text-slate-900">
                                            {request.materialName}
                                        </h3>

                                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${status}`}>
                                            {request.status}
                                        </span>

                                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${priority}`}>
                                            {request.priority} Priority
                                        </span>
                                    </div>

                                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
                                        <span className="flex items-center gap-1.5">
                                            <Building2 size={15} />
                                            {getProjectName(request.projectId)}
                                        </span>

                                        <span className="flex items-center gap-1.5">
                                            <Package size={15} />
                                            {request.quantity.toLocaleString()} {request.unit}
                                        </span>

                                        <span className="flex items-center gap-1.5">
                                            <CalendarDays size={15} />
                                            Required: {request.requiredDate}
                                        </span>
                                    </div>

                                    {request.reason && (
                                        <p className="mt-3 text-sm text-slate-600">
                                            <span className="font-semibold text-slate-700">Reason: </span>
                                            {request.reason}
                                        </p>
                                    )}
                                </div>

                                <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4 xl:border-0 xl:pt-0">
                                    {request.status === "Pending" && (
                                        <>
                                            <button
                                                onClick={() => openEdit(request)}
                                                title="Edit request"
                                                className="rounded-lg border border-slate-200 p-2.5 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                                            >
                                                <Pencil size={17} />
                                            </button>

                                            <button
                                                onClick={() => updateStatus(request.id, "Rejected")}
                                                className="rounded-xl border border-red-200 px-3 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                                            >
                                                Reject
                                            </button>

                                            <button
                                                onClick={() => updateStatus(request.id, "Approved")}
                                                className="rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
                                            >
                                                Approve
                                            </button>
                                        </>
                                    )}

                                    {request.status === "Approved" && (
                                        <button
                                            onClick={() => updateStatus(request.id, "Delivered")}
                                            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
                                        >
                                            <Truck size={15} />
                                            Mark Delivered
                                        </button>
                                    )}

                                    {request.status === "Rejected" && (
                                        <span className="text-xs font-medium text-red-500">
                                            Request declined
                                        </span>
                                    )}

                                    {request.status === "Delivered" && (
                                        <span className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-600">
                                            <CheckCircle2 size={16} />
                                            Inventory Updated
                                        </span>
                                    )}

                                    {request.status !== "Delivered" && (
                                        <button
                                            onClick={() => setDeleteId(request.id)}
                                            title="Delete request"
                                            className="rounded-lg border border-slate-200 p-2.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
                                        >
                                            <Trash2 size={17} />
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Empty state */}
            {filteredRequests.length === 0 && (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                    <ClipboardList className="mx-auto text-slate-300" size={40} />
                    <h3 className="mt-3 font-semibold text-slate-800">
                        No material requests found
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                        Create a new request or change your filters.
                    </p>
                    <button
                        onClick={openCreate}
                        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                        <Plus size={16} />
                        Create Request
                    </button>
                </div>
            )}

            {/* Create / Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm">
                    <div className="my-auto w-full max-w-xl rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-slate-100 p-5">
                            <div>
                                <h2 className="text-xl font-bold text-slate-900">
                                    {editingId ? "Edit Material Request" : "Create Material Request"}
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Submit a material requirement for a project.
                                </p>
                            </div>

                            <button
                                onClick={() => setShowModal(false)}
                                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4 p-5">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                    Project *
                                </label>
                                <select
                                    required
                                    value={form.projectId}
                                    onChange={e => handleProjectChange(e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500"
                                >
                                    <option value="">Select Project</option>
                                    {projects.map(project => (
                                        <option key={project.id} value={String(project.id)}>
                                            {project.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                    Material *
                                </label>
                                <select
                                    required
                                    value={form.materialId}
                                    onChange={e => setForm({ ...form, materialId: e.target.value })}
                                    disabled={!form.projectId || availableMaterials.length === 0}
                                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500 disabled:bg-slate-100"
                                >
                                    <option value="">
                                        {!form.projectId
                                            ? "Select a project first"
                                            : availableMaterials.length === 0
                                                ? "No materials in this project"
                                                : "Select Material"}
                                    </option>

                                    {availableMaterials.map(material => (
                                        <option key={material.id} value={material.id}>
                                            {material.name} — Available: {material.quantity} {material.unit}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                        Required Quantity *
                                    </label>
                                    <input
                                        type="number"
                                        min="1"
                                        required
                                        value={form.quantity}
                                        onChange={e => setForm({ ...form, quantity: Number(e.target.value) })}
                                        className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                        Priority
                                    </label>
                                    <select
                                        value={form.priority}
                                        onChange={e => setForm({ ...form, priority: e.target.value as Priority })}
                                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500"
                                    >
                                        <option value="Low">Low</option>
                                        <option value="Medium">Medium</option>
                                        <option value="High">High</option>
                                        <option value="Urgent">Urgent</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                    Required Date *
                                </label>
                                <input
                                    type="date"
                                    required
                                    min={new Date().toISOString().split("T")[0]}
                                    value={form.requiredDate}
                                    onChange={e => setForm({ ...form, requiredDate: e.target.value })}
                                    className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                    Reason / Description
                                </label>
                                <textarea
                                    rows={3}
                                    value={form.reason}
                                    onChange={e => setForm({ ...form, reason: e.target.value })}
                                    placeholder="Why is this material required?"
                                    className="w-full resize-none rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
                                />
                            </div>

                            <div className="rounded-xl bg-blue-50 p-3 text-xs leading-relaxed text-blue-700">
                                <AlertTriangle size={15} className="mr-1 inline" />
                                Stock will only be deducted after the request is approved and marked as Delivered.
                            </div>

                            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
                                >
                                    {editingId ? "Save Changes" : "Submit Request"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete confirmation */}
            {deleteId && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
                        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
                            <Trash2 size={22} />
                        </div>

                        <h3 className="text-lg font-bold text-slate-900">
                            Delete this request?
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">
                            This action cannot be undone.
                        </p>

                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                onClick={() => setDeleteId(null)}
                                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={confirmDelete}
                                className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Toast */}
            {toast && (
                <div className="fixed bottom-6 right-6 z-[120] max-w-sm rounded-xl bg-slate-900 px-5 py-4 text-sm font-medium text-white shadow-2xl">
                    {toast}
                </div>
            )}
        </div>
    );
}
