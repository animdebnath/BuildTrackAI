
import { useEffect, useMemo, useState } from "react";
import {
    Search,
    Plus,
    RefreshCw,
    Package,
    DollarSign,
    AlertTriangle,
    XCircle,
    Pencil,
    Trash2,
    ArrowDownToLine,
    ArrowUpFromLine,
    X,
    Boxes,
} from "lucide-react";

import { inventoryService } from "../lib/inventoryService";
import type {
    InventoryItem,
    CreateInventoryItem,
} from "../types/inventory";ls
const emptyForm: CreateInventoryItem = {
    materialId: "",
    warehouseId: null,
    sku: "",
    unit: "",
    quantity: 0,
    minimumStockLevel: 0,
    unitPrice: 0,
};

export default function Inventory() {
    const [items, setItems] = useState<InventoryItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [form, setForm] = useState<CreateInventoryItem>(emptyForm);

    const [showStockModal, setShowStockModal] = useState(false);
    const [stockType, setStockType] = useState<"In" | "Out">("In");
    const [selectedItem, setSelectedItem] =
        useState<InventoryItem | null>(null);
    const [stockQuantity, setStockQuantity] = useState(0);
    const [stockNotes, setStockNotes] = useState("");

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadInventory = async () => {
        try {
            setLoading(true);
            const data = await inventoryService.getAll();
            setItems(Array.isArray(data) ? data : []);
            setError("");
        } catch (err: any) {
            setError(
                err.response?.data?.message ||
                "Unable to load inventory. Check API connection."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadInventory();
    }, []);

    const getStatus = (item: InventoryItem) => {
        if (item.quantity <= 0) return "Out";
        if (item.quantity <= item.minimumStockLevel) return "Low";
        return "Available";
    };

    const stats = useMemo(() => {
        return {
            total: items.length,
            value: items.reduce(
                (sum, item) => sum + item.quantity * item.unitPrice,
                0
            ),
            low: items.filter(
                (item) => getStatus(item) === "Low"
            ).length,
            out: items.filter(
                (item) => getStatus(item) === "Out"
            ).length,
        };
    }, [items]);

    const filteredItems = useMemo(() => {
        return items.filter((item) => {
            const query = search.toLowerCase();

            const matchesSearch =
                (item.materialName || "").toLowerCase().includes(query) ||
                item.sku.toLowerCase().includes(query) ||
                (item.warehouseName || "").toLowerCase().includes(query);

            const status = getStatus(item);

            const matchesStatus =
                statusFilter === "All" ||
                (statusFilter === "Available" && status === "Available") ||
                (statusFilter === "Low" && status === "Low") ||
                (statusFilter === "Out" && status === "Out");

            return matchesSearch && matchesStatus;
        });
    }, [items, search, statusFilter]);

    const openCreateModal = () => {
        setEditingId(null);
        setForm(emptyForm);
        setShowModal(true);
    };

    const openEditModal = (item: InventoryItem) => {
        setEditingId(item.id);

        setForm({
            materialId: item.materialId,
            warehouseId: item.warehouseId,
            sku: item.sku,
            unit: item.unit,
            quantity: item.quantity,
            minimumStockLevel: item.minimumStockLevel,
            unitPrice: item.unitPrice,
        });

        setShowModal(true);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            if (!form.materialId.trim() || !form.sku.trim() || !form.unit.trim()) {
                setError("Material ID, SKU and Unit are required.");
                return;
            }

            if (
                form.quantity < 0 ||
                form.minimumStockLevel < 0 ||
                form.unitPrice < 0
            ) {
                setError("Quantity, minimum stock and price cannot be negative.");
                return;
            }

            if (editingId) {
                await inventoryService.update(editingId, form);
                setSuccess("Inventory updated successfully.");
            } else {
                await inventoryService.create(form);
                setSuccess("Inventory created successfully.");
            }

            setShowModal(false);
            setForm(emptyForm);
            setEditingId(null);
            setError("");
            await loadInventory();
        } catch (err: any) {
            setError(
                err.response?.data?.message ||
                "Unable to save inventory."
            );
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm("Are you sure you want to delete this item?")) {
            return;
        }

        try {
            await inventoryService.delete(id);
            setSuccess("Inventory deleted successfully.");
            await loadInventory();
        } catch (err: any) {
            setError(
                err.response?.data?.message ||
                "Unable to delete inventory."
            );
        }
    };

    const openStockModal = (
        item: InventoryItem,
        type: "In" | "Out"
    ) => {
        setSelectedItem(item);
        setStockType(type);
        setStockQuantity(0);
        setStockNotes("");
        setShowStockModal(true);
    };

    const handleStockSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!selectedItem || stockQuantity <= 0) {
            setError("Enter a valid stock quantity.");
            return;
        }

        if (
            stockType === "Out" &&
            stockQuantity > selectedItem.quantity
        ) {
            setError("Stock out quantity exceeds available stock.");
            return;
        }

        try {
            const payload = {
                inventoryItemId: selectedItem.id,
                quantity: stockQuantity,
                notes: stockNotes,
            };

            if (stockType === "In") {
                await inventoryService.stockIn(payload);
            } else {
                await inventoryService.stockOut(payload);
            }

            setShowStockModal(false);
            setSuccess(`Stock ${stockType} completed successfully.`);
            setError("");
            await loadInventory();
        } catch (err: any) {
            setError(
                err.response?.data?.message ||
                `Stock ${stockType} failed.`
            );
        }
    };

    const closeModal = () => {
        setShowModal(false);
        setShowStockModal(false);
        setError("");
    };

    const money = (amount: number) =>
        new Intl.NumberFormat("en-BD", {
            style: "currency",
            currency: "BDT",
            maximumFractionDigits: 2,
        }).format(amount);

    return (
        <div className= "min-h-screen bg-slate-50 p-5 md:p-8" >

        {/* Header */ }
        < div className = "mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center" >
            <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-blue-600" >
                <Package size={ 18 } />
            Inventory Management
        </div>

        < h1 className = "text-3xl font-bold text-slate-900" >
            Inventory
            </h1>

            < p className = "mt-1 text-sm text-slate-500" >
                Manage warehouse stock, materials and transactions.
          </p>
                    </div>

                    < div className = "flex gap-3" >
                        <button
            onClick={ loadInventory }
    className = "flex items-center gap-2 rounded-xl border bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100"
        >
        <RefreshCw size={ 17 } />
    Refresh
        </button>

        < button
    onClick = { openCreateModal }
    className = "flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow hover:bg-blue-700"
        >
        <Plus size={ 18 } />
            Add Inventory
        </button>
        </div>
        </div>

    {/* Messages */ }
    {
        error && (
            <div className="mb-5 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700" >
            { error }
                < button onClick = {() => setError("")
    }>
        <X size={ 17 } />
            </button>
            </div>
      )
}

{
    success && (
        <div className="mb-5 flex items-center justify-between rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700" >
        { success }
            < button onClick = {() => setSuccess("")
}>
    <X size={ 17 } />
        </button>
        </div>
      )}

{/* Statistics */ }
<div className="mb-7 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4" >

    <StatCard
          title="Total Inventory"
value = { stats.total.toString() }
icon = {< Boxes size = { 24} />}
color = "blue"
    />

    <StatCard
          title="Total Stock Value"
value = { money(stats.value) }
icon = {< DollarSign size = { 24} />}
color = "purple"
    />

    <StatCard
          title="Low Stock Items"
value = { stats.low.toString() }
icon = {< AlertTriangle size = { 24} />}
color = "orange"
    />

    <StatCard
          title="Out of Stock"
value = { stats.out.toString() }
icon = {< XCircle size = { 24} />}
color = "red"
    />
    </div>

{/* Search and Filter */ }
<div className="mb-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:flex-row" >

    <div className="relative flex-1" >
        <Search
            size={ 19 }
className = "absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
    />

    <input
            value={ search }
onChange = {(e) => setSearch(e.target.value)}
placeholder = "Search by material, SKU or warehouse..."
className = "w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 outline-none focus:border-blue-500"
    />
    </div>

    < select
value = { statusFilter }
onChange = {(e) => setStatusFilter(e.target.value)}
className = "rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none"
    >
    <option value="All" > All Stock Status </option>
        < option value = "Available" > Available </option>
            < option value = "Low" > Low Stock </option>
                < option value = "Out" > Out of Stock </option>
                    </select>
                    </div>

{/* Inventory Table */ }
<div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm" >

    <div className="flex items-center justify-between border-b p-5" >
        <h2 className="font-bold text-slate-800" >
            Inventory Items
                </h2>

                < span className = "text-sm text-slate-500" >
                { filteredItems.length } items
                    </span>
                    </div>

{
    loading ? (
        <div className= "p-12 text-center text-slate-500" >
        Loading inventory...
    </div>
        ) : filteredItems.length === 0 ? (
        <div className= "p-14 text-center" >
        <Package
              size={ 45 }
    className = "mx-auto mb-3 text-slate-300"
        />
        <h3 className="font-semibold text-slate-700" >
            No inventory found
                </h3>
                < p className = "mt-1 text-sm text-slate-500" >
                    Add your first inventory item to get started.
            </p>
                        </div>
        ) : (
        <div className= "overflow-x-auto" >
        <table className="w-full min-w-[1000px] text-left text-sm" >

            <thead className="bg-slate-50 text-xs uppercase text-slate-500" >
                <tr>
                <th className="px-5 py-4" > Material / SKU </th>
                    < th className = "px-5 py-4" > Warehouse </th>
                        < th className = "px-5 py-4" > Quantity </th>
                            < th className = "px-5 py-4" > Minimum Stock </th>
                                < th className = "px-5 py-4" > Unit Price </th>
                                    < th className = "px-5 py-4" > Stock Value </th>
                                        < th className = "px-5 py-4" > Status </th>
                                            < th className = "px-5 py-4" > Actions </th>
                                                </tr>
                                                </thead>

                                                < tbody className = "divide-y divide-slate-100" >
                                                {
                                                    filteredItems.map((item) => {
                                                        const status = getStatus(item);

                                                        return (
                                                            <tr
                      key= { item.id }
                                                        className = "hover:bg-slate-50"
                                                            >
                                                            <td className="px-5 py-4" >
                                                                <div className="font-semibold text-slate-800" >
                                                                { item.materialName || item.materialId }
                                                                    </div>
                                                                    < div className = "mt-1 text-xs text-slate-400" >
                                                                        SKU: { item.sku }
                                                        </div>
                                                            </td>

                                                            < td className = "px-5 py-4 text-slate-600" >
                                                            { item.warehouseName || "Not assigned" }
                                                                </td>

                                                                < td className = "px-5 py-4 font-semibold" >
                                                                { item.quantity } { item.unit }
                                                        </td>

                                                            < td className = "px-5 py-4 text-slate-600" >
                                                            { item.minimumStockLevel } { item.unit }
                                                        </td>

                                                            < td className = "px-5 py-4" >
                                                            { money(item.unitPrice)
                                                }
                                                    </td>

                                                    < td className = "px-5 py-4 font-semibold" >
                                                    { money(item.quantity * item.unitPrice) }
                                                        </td>

                                                        < td className = "px-5 py-4" >
                                                            <span
                          className={
        `rounded-full px-3 py-1 text-xs font-semibold ${status === "Available"
            ? "bg-green-100 text-green-700"
            : status === "Low"
                ? "bg-orange-100 text-orange-700"
                : "bg-red-100 text-red-700"
        }`
    }
                        >
    { status === "Low"
        ? "Low Stock"
        : status === "Out"
            ? "Out of Stock"
            : "Available"
}
</span>
    </td>

    < td className = "px-5 py-4" >
        <div className="flex items-center gap-2" >

            <button
                            title="Stock In"
onClick = {() => openStockModal(item, "In")}
className = "rounded-lg bg-green-50 p-2 text-green-700 hover:bg-green-100"
    >
    <ArrowDownToLine size={ 17 } />
        </button>

        < button
title = "Stock Out"
onClick = {() => openStockModal(item, "Out")}
disabled = { item.quantity <= 0 }
className = "rounded-lg bg-orange-50 p-2 text-orange-700 hover:bg-orange-100 disabled:opacity-40"
    >
    <ArrowUpFromLine size={ 17 } />
        </button>

        < button
title = "Edit"
onClick = {() => openEditModal(item)}
className = "rounded-lg bg-blue-50 p-2 text-blue-700 hover:bg-blue-100"
    >
    <Pencil size={ 17 } />
        </button>

        < button
title = "Delete"
onClick = {() => handleDelete(item.id)}
className = "rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
    >
    <Trash2 size={ 17 } />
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
</div>

{/* Add / Edit Modal */ }
{
    showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4" >

            <div className="my-5 w-full max-w-xl rounded-2xl bg-white shadow-xl" >

                <div className="flex items-center justify-between border-b p-5" >
                    <h2 className="text-xl font-bold text-slate-800" >
                    { editingId? "Edit Inventory": "Add Inventory" }
                        </h2>

                        < button onClick = { closeModal } >
                            <X size={ 22 } />
                                </button>
                                </div>

                                < form onSubmit = { handleSave } className = "space-y-4 p-6" >

                                    <FormField label="Material ID" >
                                        <input
                  required
    value = { form.materialId }
    onChange = {(e) =>
    setForm({ ...form, materialId: e.target.value })
}
placeholder = "Enter existing Material GUID"
className = "form-input"
    />
    </FormField>

    < FormField label = "Warehouse ID (Optional)" >
        <input
                  value={ form.warehouseId || "" }
onChange = {(e) =>
setForm({
    ...form,
    warehouseId: e.target.value || null,
})
                  }
placeholder = "Enter Warehouse GUID"
className = "form-input"
    />
    </FormField>

    < div className = "grid grid-cols-2 gap-4" >
        <FormField label="SKU" >
            <input
                    required
value = { form.sku }
onChange = {(e) =>
setForm({ ...form, sku: e.target.value })
                    }
className = "form-input"
    />
    </FormField>

    < FormField label = "Unit" >
        <input
                    required
value = { form.unit }
onChange = {(e) =>
setForm({ ...form, unit: e.target.value })
                    }
placeholder = "kg, bag, pcs"
className = "form-input"
    />
    </FormField>
    </div>

    < div className = "grid grid-cols-2 gap-4" >
        <FormField label="Initial Quantity" >
            <input
                    type="number"
min = "0"
step = "0.01"
required
value = { form.quantity }
onChange = {(e) =>
setForm({
    ...form,
    quantity: Number(e.target.value),
})
                    }
className = "form-input"
    />
    </FormField>

    < FormField label = "Minimum Stock" >
        <input
                    type="number"
min = "0"
step = "0.01"
required
value = { form.minimumStockLevel }
onChange = {(e) =>
setForm({
    ...form,
    minimumStockLevel: Number(e.target.value),
})
                    }
className = "form-input"
    />
    </FormField>
    </div>

    < FormField label = "Unit Price (BDT)" >
        <input
                  type="number"
min = "0"
step = "0.01"
required
value = { form.unitPrice }
onChange = {(e) =>
setForm({
    ...form,
    unitPrice: Number(e.target.value),
})
                  }
className = "form-input"
    />
    </FormField>

    < div className = "flex justify-end gap-3 border-t pt-5" >
        <button
                  type="button"
onClick = { closeModal }
className = "rounded-xl border px-5 py-3 font-semibold text-slate-600"
    >
    Cancel
    </button>

    < button
type = "submit"
className = "rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
    >
{ editingId? "Update Inventory": "Save Inventory" }
    </button>
    </div>

    </form>
    </div>
    </div>
      )}

{/* Stock In / Out Modal */ }
{
    showStockModal && selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" >

            <div className="w-full max-w-md rounded-2xl bg-white shadow-xl" >

                <div className="flex items-center justify-between border-b p-5" >
                    <h2 className="text-xl font-bold" >
                        Stock { stockType }
    </h2>
        < button onClick = { closeModal } >
            <X size={ 22 } />
                </button>
                </div>

                < form onSubmit = { handleStockSubmit } className = "space-y-5 p-6" >

                    <div className="rounded-xl bg-slate-50 p-4" >
                        <p className="font-semibold" >
                        { selectedItem.materialName || selectedItem.sku }
                            </p>
                            < p className = "mt-1 text-sm text-slate-500" >
                                Available: { selectedItem.quantity } { selectedItem.unit }
    </p>
        </div>

        < FormField label = {`Quantity (${selectedItem.unit})`
}>
    <input
                  type="number"
min = "0.01"
step = "0.01"
required
value = { stockQuantity || ""}
onChange = {(e) =>
setStockQuantity(Number(e.target.value))
                  }
className = "form-input"
    />
    </FormField>

    < FormField label = "Notes" >
        <textarea
                  rows={ 3 }
value = { stockNotes }
onChange = {(e) => setStockNotes(e.target.value)}
placeholder = "Enter transaction notes..."
className = "form-input"
    />
    </FormField>

    < button
type = "submit"
className = {`w-full rounded-xl py-3 font-semibold text-white ${stockType === "In"
        ? "bg-green-600 hover:bg-green-700"
        : "bg-orange-600 hover:bg-orange-700"
    }`}
              >
    Confirm Stock { stockType }
</button>

    </form>
    </div>
    </div>
      )}
</div>
  );
}

function StatCard({
    title,
    value,
    icon,
    color,
}: {
    title: string;
    value: string;
    icon: React.ReactNode;
    color: string;
}) {
    const colors: Record<string, string> = {
        blue: "bg-blue-50 text-blue-600",
        purple: "bg-purple-50 text-purple-600",
        orange: "bg-orange-50 text-orange-600",
        red: "bg-red-50 text-red-600",
    };

    return (
        <div className= "flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" >
        <div>
        <p className="text-sm text-slate-500" > { title } </p>
            < h3 className = "mt-3 text-2xl font-bold text-slate-900" >
            { value }
                </h3>
                </div>

                < div className = {`rounded-xl p-4 ${colors[color]}`
}>
{ icon }
    </div>
    </div>
  );
}

function FormField({
    label,
    children,
}: {
    label: string;
    children: React.ReactNode;
}) {
    return (
        <div>
        <label className= "mb-2 block text-sm font-semibold text-slate-700" >
        { label }
        </label>
    { children }
    </div>
  );
}
