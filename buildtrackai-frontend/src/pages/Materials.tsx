import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
    Plus, Search, Package, Boxes, AlertTriangle,
    XCircle, Pencil, Trash2, LayoutGrid, List,
    X, DollarSign, Truck, Building2, RefreshCw
} from "lucide-react";

import api from "../lib/api";
import projectService, { type ProjectApiDto } from "../services/projectService";

// ==================== TYPES ====================

interface Material {
    id: string;
    projectId: string;
    projectName: string;
    materialName: string;
    category: string;
    unit: string;
    availableQuantity: number;
    minimumStockLevel: number;
    unitPrice: number;
    totalStockValue: number;
    supplierName: string | null;
    status: string;
    createdById: string;
    createdByName: string;
    createdAt: string;
    updatedAt: string | null;
}

interface MaterialRequest {
    projectId: string;
    materialName: string;
    category: string;
    unit: string;
    availableQuantity: number;
    minimumStockLevel: number;
    unitPrice: number;
    supplierName: string | null;
}

type UpdateMaterialRequest = Omit<MaterialRequest, "projectId">;

interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data: T;
}

type MaterialForm = {
    projectId: string;
    materialName: string;
    category: string;
    unit: string;
    availableQuantity: number;
    minimumStockLevel: number;
    unitPrice: number;
    supplierName: string;
};

// ==================== CONSTANTS ====================

const emptyForm: MaterialForm = {
    projectId: "",
    materialName: "",
    category: "Cement",
    unit: "Bags",
    availableQuantity: 0,
    minimumStockLevel: 0,
    unitPrice: 0,
    supplierName: ""
};

const categories = [
    "Cement", "Steel", "Sand", "Bricks",
    "Aggregate", "Electrical", "Plumbing",
    "Finishing", "Other"
];

const units = [
    "Bags", "Ton", "KG", "CFT",
    "Cubic Meter", "Pieces", "Liter",
    "Roll", "Box"
];

const inputClass =
    "w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500";

// ==================== HELPERS ====================

function money(value: number) {
    return new Intl.NumberFormat("en-BD", {
        style: "currency",
        currency: "BDT",
        maximumFractionDigits: 2
    }).format(value);
}

function getStockStatus(material: Material) {
    if (material.availableQuantity <= 0) {
        return { label: "Out of Stock", style: "bg-red-50 text-red-700" };
    }

    if (material.availableQuantity <= material.minimumStockLevel) {
        return { label: "Low Stock", style: "bg-amber-50 text-amber-700" };
    }

    return { label: "Available", style: "bg-emerald-50 text-emerald-700" };
}

function getErrorMessage(error: unknown): string {
    const err = error as {
        response?: { data?: { message?: string; title?: string } };
        message?: string;
    };

    return (
        err.response?.data?.message ||
        err.response?.data?.title ||
        err.message ||
        "Something went wrong. Please try again."
    );
}

// ==================== COMPONENT ====================

export default function Materials() {
    const [projects, setProjects] = useState<ProjectApiDto[]>([]);
    const [projectsLoaded, setProjectsLoaded] = useState(false);
    const [projectsReloadKey, setProjectsReloadKey] = useState(0);
    const [reloadKey, setReloadKey] = useState(0);
    const [materials, setMaterials] = useState<Material[]>([]);

    const [selectedProjectId, setSelectedProjectId] = useState("All");
    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("All");
    const [stockFilter, setStockFilter] = useState("All");

    const [view, setView] = useState<"grid" | "table">("grid");

    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [deleteId, setDeleteId] = useState<string | null>(null);

    const [form, setForm] = useState<MaterialForm>(emptyForm);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const [error, setError] = useState("");
    const [toast, setToast] = useState("");

    // ==================== TOAST ====================

    function showMessage(message: string) {
        setToast(message);
        window.setTimeout(() => setToast(""), 3000);
    }

    // ==================== LOAD DATA ====================

    function refresh() {
        setError("");
        setLoading(true);
        setReloadKey(key => key + 1);
    }

    function retryProjects() {
        setError("");
        setLoading(true);
        setProjectsLoaded(false);
        setProjectsReloadKey(key => key + 1);
    }

    useEffect(() => {
        let cancelled = false;

        projectService
            .getAll()
            .then(result => {
                if (cancelled) return;
                setProjects(result);
                setProjectsLoaded(true);
                if (result.length === 0) setLoading(false);
            })
            .catch(err => {
                if (cancelled) return;
                console.error("Project loading failed:", err);
                setError(getErrorMessage(err));
                setProjectsLoaded(true);
                setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [projectsReloadKey]);

    useEffect(() => {
        if (!projectsLoaded || projects.length === 0) return;

        let cancelled = false;

        async function fetchMaterials() {
            try {
                let result: Material[] = [];

                if (selectedProjectId !== "All") {
                    const response = await api.get<ApiResponse<Material[]>>(
                        `/materials/project/${selectedProjectId}`
                    );
                    result = response.data.data ?? [];
                } else {
                    const responses = await Promise.all(
                        projects.map(project =>
                            api.get<ApiResponse<Material[]>>(
                                `/materials/project/${project.id}`
                            )
                        )
                    );
                    result = responses.flatMap(response => response.data.data ?? []);
                }

                if (!cancelled) setMaterials(result);
            } catch (err) {
                if (cancelled) return;
                console.error("Material loading failed:", err);
                setError(getErrorMessage(err));
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        fetchMaterials();

        return () => {
            cancelled = true;
        };
    }, [projects, projectsLoaded, selectedProjectId, reloadKey]);

    // ==================== FILTER MATERIALS ====================

    const filteredMaterials = useMemo(() => {
        const query = search.toLowerCase();

        return materials.filter(material => {
            const searchMatch = [
                material.materialName,
                material.category,
                material.supplierName || "",
                material.projectName
            ]
                .join(" ")
                .toLowerCase()
                .includes(query);

            const categoryMatch =
                categoryFilter === "All" || material.category === categoryFilter;

            const stockMatch =
                stockFilter === "All" ||
                getStockStatus(material).label === stockFilter;

            return searchMatch && categoryMatch && stockMatch;
        });
    }, [materials, search, categoryFilter, stockFilter]);

    // ==================== STATISTICS ====================

    const stats = useMemo(() => {
        const low = materials.filter(
            m => m.availableQuantity > 0 && m.availableQuantity <= m.minimumStockLevel
        ).length;

        const out = materials.filter(m => m.availableQuantity <= 0).length;

        return {
            total: materials.length,
            stockValue: materials.reduce(
                (sum, m) => sum + m.availableQuantity * m.unitPrice,
                0
            ),
            low,
            out
        };
    }, [materials]);

    // ==================== CREATE MATERIAL ====================

    function openCreate() {
        if (projects.length === 0) {
            showMessage("Please create a project first.");
            return;
        }

        setEditingId(null);
        setForm({
            ...emptyForm,
            projectId: selectedProjectId !== "All" ? selectedProjectId : projects[0].id
        });
        setShowModal(true);
    }

    // ==================== EDIT MATERIAL ====================

    function openEdit(material: Material) {
        setEditingId(material.id);
        setForm({
            projectId: material.projectId,
            materialName: material.materialName,
            category: material.category,
            unit: material.unit,
            availableQuantity: material.availableQuantity,
            minimumStockLevel: material.minimumStockLevel,
            unitPrice: material.unitPrice,
            supplierName: material.supplierName || ""
        });
        setShowModal(true);
    }

    // ==================== CREATE / UPDATE ====================

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (saving) return;

        if (!form.projectId || !form.materialName.trim()) {
            showMessage("Please fill in all required fields.");
            return;
        }

        if (
            form.availableQuantity < 0 ||
            form.minimumStockLevel < 0 ||
            form.unitPrice < 0
        ) {
            showMessage("Values cannot be negative.");
            return;
        }

        const request: MaterialRequest = {
            projectId: form.projectId,
            materialName: form.materialName.trim(),
            category: form.category.trim(),
            unit: form.unit,
            availableQuantity: form.availableQuantity,
            minimumStockLevel: form.minimumStockLevel,
            unitPrice: form.unitPrice,
            supplierName: form.supplierName.trim() || null
        };

        try {
            setSaving(true);

            if (editingId) {
                const updateRequest: UpdateMaterialRequest = {
                    materialName: request.materialName,
                    category: request.category,
                    unit: request.unit,
                    availableQuantity: request.availableQuantity,
                    minimumStockLevel: request.minimumStockLevel,
                    unitPrice: request.unitPrice,
                    supplierName: request.supplierName
                };

                await api.put(`/materials/${editingId}`, updateRequest);
                showMessage("Material updated successfully.");
            } else {
                await api.post("/materials", request);
                showMessage("Material created successfully.");
            }

            setShowModal(false);
            setEditingId(null);
            setForm(emptyForm);

            refresh();
        } catch (err) {
            console.error("Material save failed:", err);
            showMessage(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    }

    // ==================== DELETE MATERIAL ====================

    async function confirmDelete() {
        if (!deleteId || deleting) return;

        try {
            setDeleting(true);

            await api.delete(`/materials/${deleteId}`);

            setDeleteId(null);
            showMessage("Material deleted successfully.");

            refresh();
        } catch (err) {
            console.error("Material deletion failed:", err);
            showMessage(getErrorMessage(err));
        } finally {
            setDeleting(false);
        }
    }

    // ==================== STAT CARDS ====================

    const statCards = [
        {
            label: "Total Materials",
            value: stats.total.toString(),
            icon: Package,
            color: "bg-blue-50 text-blue-600"
        },
        {
            label: "Total Stock Value",
            value: money(stats.stockValue),
            icon: DollarSign,
            color: "bg-indigo-50 text-indigo-600"
        },
        {
            label: "Low Stock Items",
            value: stats.low.toString(),
            icon: AlertTriangle,
            color: "bg-amber-50 text-amber-600"
        },
        {
            label: "Out of Stock",
            value: stats.out.toString(),
            icon: XCircle,
            color: "bg-red-50 text-red-600"
        }
    ];

    // ==================== UI ====================

    return (
        <div className="w-full min-w-0 space-y-6 pb-8">

            {/* HEADER */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-600">
                        <Package size={15} />
                        Inventory Management
                    </div>

                    <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                        Materials Management
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Manage construction materials and project inventory.
                    </p>
                </div>

                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={refresh}
                        disabled={loading || projects.length === 0}
                        className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>

                    <button
                        type="button"
                        onClick={openCreate}
                        disabled={projects.length === 0}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-blue-700 disabled:opacity-50"
                    >
                        <Plus size={18} />
                        Add Material
                    </button>
                </div>
            </div>

            {/* ERROR */}
            {error && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    <span>{error}</span>

                    <button
                        type="button"
                        onClick={projects.length === 0 ? retryProjects : refresh}
                        className="font-semibold underline"
                    >
                        Retry
                    </button>
                </div>
            )}

            {/* PROJECT SELECTOR */}
            <div className="flex flex-col gap-4 rounded-2xl border border-blue-100 bg-blue-50/50 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
                        <Building2 size={22} />
                    </div>

                    <div>
                        <h2 className="font-bold text-slate-900">Project Inventory</h2>
                        <p className="mt-1 text-xs text-slate-500">
                            Select a project to view its materials.
                        </p>
                    </div>
                </div>

                <div className="w-full sm:max-w-sm">
                    <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                        Select Project
                    </label>

                    <select
                        value={selectedProjectId}
                        onChange={e => {
                            setSelectedProjectId(e.target.value);
                            setLoading(true);
                            setCategoryFilter("All");
                            setStockFilter("All");
                        }}
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                    >
                        <option value="All">All Projects</option>
                        {projects.map(project => (
                            <option key={project.id} value={project.id}>
                                {project.projectName}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* NO PROJECTS */}
            {!loading && projectsLoaded && projects.length === 0 && !error && (
                <div className="rounded-2xl border border-dashed border-amber-300 bg-amber-50 p-8 text-center">
                    <Building2 className="mx-auto text-amber-600" size={35} />

                    <h3 className="mt-3 font-bold text-slate-900">
                        No Projects Available
                    </h3>

                    <p className="mt-1 text-sm text-slate-600">
                        Create a project before adding materials.
                    </p>
                </div>
            )}

            {/* STATISTICS */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {statCards.map(item => {
                    const Icon = item.icon;

                    return (
                        <div
                            key={item.label}
                            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <div>
                                    <p className="text-sm text-slate-500">{item.label}</p>
                                    <h2 className="mt-2 break-words text-2xl font-bold text-slate-900">
                                        {loading ? "..." : item.value}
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

            {/* FILTERS */}
            <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 lg:flex-row">
                <div className="relative flex-1">
                    <Search
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Search materials or suppliers..."
                        className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
                    />
                </div>

                <select
                    value={categoryFilter}
                    onChange={e => setCategoryFilter(e.target.value)}
                    className="rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none"
                >
                    <option value="All">All Categories</option>
                    {categories.map(category => (
                        <option key={category} value={category}>
                            {category}
                        </option>
                    ))}
                </select>

                <select
                    value={stockFilter}
                    onChange={e => setStockFilter(e.target.value)}
                    className="rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none"
                >
                    <option value="All">All Stock Status</option>
                    <option value="Available">Available</option>
                    <option value="Low Stock">Low Stock</option>
                    <option value="Out of Stock">Out of Stock</option>
                </select>

                <div className="flex rounded-xl border border-slate-200 p-1">
                    <button
                        type="button"
                        onClick={() => setView("grid")}
                        title="Grid view"
                        className={`rounded-lg p-2 ${view === "grid" ? "bg-blue-50 text-blue-600" : "text-slate-400"}`}
                    >
                        <LayoutGrid size={19} />
                    </button>

                    <button
                        type="button"
                        onClick={() => setView("table")}
                        title="Table view"
                        className={`rounded-lg p-2 ${view === "table" ? "bg-blue-50 text-blue-600" : "text-slate-400"}`}
                    >
                        <List size={19} />
                    </button>
                </div>
            </div>

            {/* LOADING */}
            {loading && (
                <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
                    <RefreshCw
                        className="mx-auto animate-spin text-blue-600"
                        size={30}
                    />
                    <p className="mt-3 text-sm text-slate-500">
                        Loading materials from server...
                    </p>
                </div>
            )}

            {/* GRID VIEW */}
            {!loading && view === "grid" && (
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 2xl:grid-cols-3">
                    {filteredMaterials.map(material => {
                        const stock = getStockStatus(material);

                        return (
                            <div
                                key={material.id}
                                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex min-w-0 gap-3">
                                        <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                                            <Package size={22} />
                                        </div>

                                        <div className="min-w-0">
                                            <h3 className="break-words font-bold text-slate-900">
                                                {material.materialName}
                                            </h3>
                                            <p className="mt-1 text-xs text-slate-500">
                                                {material.category}
                                            </p>
                                        </div>
                                    </div>

                                    <span
                                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${stock.style}`}
                                    >
                                        {stock.label}
                                    </span>
                                </div>

                                <div className="mt-5 rounded-xl bg-slate-50 p-4">
                                    <p className="text-xs text-slate-500">Available Quantity</p>
                                    <h2 className="mt-1 text-2xl font-bold text-slate-900">
                                        {material.availableQuantity.toLocaleString()}{" "}
                                        <span className="text-sm font-medium text-slate-500">
                                            {material.unit}
                                        </span>
                                    </h2>
                                </div>

                                <div className="mt-4 grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-xs text-slate-400">Unit Price</p>
                                        <p className="mt-1 font-bold text-slate-800">
                                            {money(material.unitPrice)}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-slate-400">Stock Value</p>
                                        <p className="mt-1 font-bold text-slate-800">
                                            {money(material.availableQuantity * material.unitPrice)}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-4 space-y-2 text-sm">
                                    <p className="flex items-center gap-2 text-slate-500">
                                        <Truck size={15} />
                                        {material.supplierName || "No supplier"}
                                    </p>

                                    <p className="text-xs text-slate-400">
                                        Project: {material.projectName}
                                    </p>

                                    <p className="text-xs text-slate-400">
                                        Minimum Stock: {material.minimumStockLevel} {material.unit}
                                    </p>
                                </div>

                                <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => openEdit(material)}
                                        title="Edit material"
                                        className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                                    >
                                        <Pencil size={16} />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setDeleteId(material.id)}
                                        title="Delete material"
                                        className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* TABLE VIEW */}
            {!loading && view === "table" && (
                <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                    <table className="w-full min-w-[1100px] text-left text-sm">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                            <tr>
                                <th className="px-5 py-4">Material</th>
                                <th className="px-5 py-4">Project</th>
                                <th className="px-5 py-4">Category</th>
                                <th className="px-5 py-4">Quantity</th>
                                <th className="px-5 py-4">Unit Price</th>
                                <th className="px-5 py-4">Supplier</th>
                                <th className="px-5 py-4">Status</th>
                                <th className="px-5 py-4 text-right">Actions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {filteredMaterials.map(material => {
                                const stock = getStockStatus(material);

                                return (
                                    <tr key={material.id} className="hover:bg-slate-50">
                                        <td className="px-5 py-4 font-semibold text-slate-800">
                                            {material.materialName}
                                        </td>

                                        <td className="px-5 py-4 text-slate-600">
                                            {material.projectName}
                                        </td>

                                        <td className="px-5 py-4 text-slate-500">
                                            {material.category}
                                        </td>

                                        <td className="px-5 py-4 text-slate-600">
                                            {material.availableQuantity.toLocaleString()} {material.unit}
                                        </td>

                                        <td className="px-5 py-4 text-slate-600">
                                            {money(material.unitPrice)}
                                        </td>

                                        <td className="px-5 py-4 text-slate-500">
                                            {material.supplierName || "—"}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-semibold ${stock.style}`}
                                            >
                                                {stock.label}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => openEdit(material)}
                                                    title="Edit material"
                                                    className="rounded-lg p-2 text-slate-500 hover:bg-blue-50 hover:text-blue-600"
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => setDeleteId(material.id)}
                                                    title="Delete material"
                                                    className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {/* EMPTY STATE */}
            {!loading && filteredMaterials.length === 0 && projects.length > 0 && (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                    <Boxes className="mx-auto text-slate-300" size={38} />

                    <h3 className="mt-3 font-semibold text-slate-800">
                        No Materials Found
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                        No materials match your current filters.
                    </p>

                    <button
                        type="button"
                        onClick={openCreate}
                        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                        <Plus size={16} />
                        Add Material
                    </button>
                </div>
            )}

            {/* ADD / EDIT MODAL */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm">
                    <div className="my-auto w-full max-w-2xl rounded-2xl bg-white shadow-2xl">

                        <div className="flex items-center justify-between border-b border-slate-100 p-5">
                            <div>
                                <h2 className="text-xl font-bold text-slate-900">
                                    {editingId ? "Edit Material" : "Add New Material"}
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Enter material inventory information.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowModal(false)}
                                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4 p-5">

                            {/* PROJECT */}
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                    Construction Project *
                                </label>

                                <select
                                    required
                                    value={form.projectId}
                                    onChange={e => setForm({ ...form, projectId: e.target.value })}
                                    disabled={!!editingId}
                                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500 disabled:bg-slate-100"
                                >
                                    <option value="">Select a project</option>
                                    {projects.map(project => (
                                        <option key={project.id} value={project.id}>
                                            {project.projectName}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* MATERIAL INFORMATION */}
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                        Material Name *
                                    </label>
                                    <input
                                        required
                                        maxLength={150}
                                        value={form.materialName}
                                        onChange={e => setForm({ ...form, materialName: e.target.value })}
                                        placeholder="e.g. Portland Cement"
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                        Category *
                                    </label>
                                    <input
                                        required
                                        maxLength={50}
                                        list="material-categories"
                                        value={form.category}
                                        onChange={e => setForm({ ...form, category: e.target.value })}
                                        className={inputClass}
                                    />
                                    <datalist id="material-categories">
                                        {categories.map(category => (
                                            <option key={category} value={category} />
                                        ))}
                                    </datalist>
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                        Unit *
                                    </label>
                                    <select
                                        required
                                        value={form.unit}
                                        onChange={e => setForm({ ...form, unit: e.target.value })}
                                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-blue-500"
                                    >
                                        {units.map(unit => (
                                            <option key={unit} value={unit}>
                                                {unit}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                        Supplier
                                    </label>
                                    <input
                                        maxLength={100}
                                        value={form.supplierName}
                                        onChange={e => setForm({ ...form, supplierName: e.target.value })}
                                        placeholder="Supplier name"
                                        className={inputClass}
                                    />
                                </div>

                                {/* QUANTITY */}
                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                        Available Quantity *
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        required
                                        value={form.availableQuantity}
                                        onChange={e =>
                                            setForm({ ...form, availableQuantity: Number(e.target.value) })
                                        }
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                        Minimum Stock Level *
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        required
                                        value={form.minimumStockLevel}
                                        onChange={e =>
                                            setForm({ ...form, minimumStockLevel: Number(e.target.value) })
                                        }
                                        className={inputClass}
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                        Unit Price (BDT) *
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        required
                                        value={form.unitPrice}
                                        onChange={e =>
                                            setForm({ ...form, unitPrice: Number(e.target.value) })
                                        }
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            {/* ACTIONS */}
                            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                                <button
                                    type="button"
                                    disabled={saving}
                                    onClick={() => setShowModal(false)}
                                    className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingId
                                            ? "Save Changes"
                                            : "Add Material"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* DELETE CONFIRMATION */}
            {deleteId && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
                        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
                            <Trash2 size={22} />
                        </div>

                        <h3 className="text-lg font-bold text-slate-900">
                            Delete Material?
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">
                            Are you sure you want to permanently delete this material?
                        </p>

                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                type="button"
                                disabled={deleting}
                                onClick={() => setDeleteId(null)}
                                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                disabled={deleting}
                                onClick={confirmDelete}
                                className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                            >
                                {deleting ? "Deleting..." : "Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* TOAST */}
            {toast && (
                <div className="fixed bottom-6 right-6 z-[120] max-w-sm rounded-xl bg-slate-900 px-5 py-4 text-sm font-medium text-white shadow-2xl">
                    {toast}
                </div>
            )}
        </div>
    );
}
