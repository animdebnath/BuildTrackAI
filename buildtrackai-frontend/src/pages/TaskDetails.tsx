
import {
    useEffect,
    useState,
    type FormEvent,
    type ReactNode,
} from "react";

import { Link, useNavigate, useParams } from "react-router-dom";

import {
    ArrowLeft,
    CalendarDays,
    CheckCircle2,
    Clock3,
    Edit3,
    FolderKanban,
    History as HistoryIcon,
    Save,
    Trash2,
    UserRound,
    X,
} from "lucide-react";

import taskService, {
    type TaskApiDto,
    type UpdateTaskRequest,
} from "../services/taskService";

import type {
    TaskPriority,
    TaskStatus,
} from "../data/taskStore";

type DetailsForm = {
    title: string;
    description: string;
    priority: TaskPriority;
    status: TaskStatus;
    progress: number;
    startDate: string;
    dueDate: string;
};

type ActivityEntry = {
    id: string;
    action: string;
    details: string;
    date: string;
};

type TaskView = {
    id: string;
    title: string;
    description: string;
    project: string;
    assignee: string;
    priority: TaskPriority;
    status: TaskStatus;
    progress: number;
    startDate: string;
    dueDate: string;
};

function mapPriority(priority: string): TaskPriority {
    return priority === "Critical" ? "Urgent" : priority as TaskPriority;
}

function mapBackendStatus(status: string, progress: number): TaskStatus {
    switch (status) {
        case "InProgress":
            return progress >= 80 ? "Review" : "In Progress";
        case "Completed":
            return "Completed";
        default:
            return "To Do";
    }
}

function mapStatus(status: TaskStatus, progress: number) {
    if (status === "Completed" || progress >= 100) {
        return {
            status: "Completed",
            progressPercentage: 100,
        };
    }

    if (status === "Review") {
        return {
            status: "InProgress",
            progressPercentage: Math.max(80, Math.min(95, progress)),
        };
    }

    if (status === "In Progress") {
        return {
            status: "InProgress",
            progressPercentage: Math.max(1, Math.min(79, progress)),
        };
    }

    return {
        status: "Pending",
        progressPercentage: 0,
    };
}

function mapTask(dto: TaskApiDto): TaskView {
    return {
        id: dto.id,
        title: dto.taskName,
        description: dto.description ?? "",
        project: dto.projectName,
        assignee: dto.assignedToName ?? "Unassigned",
        priority: mapPriority(dto.priority),
        status: mapBackendStatus(dto.status, dto.progressPercentage),
        progress: dto.progressPercentage,
        startDate: dto.startDate.slice(0, 10),
        dueDate: dto.dueDate.slice(0, 10),
    };
}

function formatDate(value: string) {
    if (!value) return "Not set";

    const date = new Date(`${value}T00:00:00`);

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

function isOverdue(task: TaskView) {
    if (task.status === "Completed" || !task.dueDate) return false;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return new Date(`${task.dueDate}T00:00:00`) < today;
}

function activityKey(id: string) {
    return `buildtrackai_task_activity_${id}`;
}

function readActivity(id: string): ActivityEntry[] {
    try {
        const saved = localStorage.getItem(activityKey(id));
        if (!saved) return [];

        const parsed: unknown = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed as ActivityEntry[] : [];
    } catch {
        return [];
    }
}

function saveActivity(id: string, entry: ActivityEntry) {
    try {
        const history = readActivity(id);
        history.unshift(entry);

        localStorage.setItem(
            activityKey(id),
            JSON.stringify(history)
        );
    } catch (error) {
        console.error("Could not save local task activity:", error);
    }
}

function TaskDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [task, setTask] = useState<TaskView | null>(null);
    const [taskDto, setTaskDto] = useState<TaskApiDto | null>(null);
    const [history, setHistory] = useState<ActivityEntry[]>([]);

    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [toast, setToast] = useState("");

    const [form, setForm] = useState<DetailsForm>({
        title: "",
        description: "",
        priority: "Medium",
        status: "To Do",
        progress: 0,
        startDate: "",
        dueDate: "",
    });

    const notify = (message: string) => {
        setToast(message);
        window.setTimeout(() => setToast(""), 2500);
    };

    const loadTask = async () => {
        if (!id) {
            setLoading(false);
            return;
        }

        setLoading(true);

        try {
            const dto = await taskService.getById(id);

            setTaskDto(dto);
            setTask(mapTask(dto));
            setHistory(readActivity(id));
        } catch (error) {
            console.error("Failed to load task:", error);
            setTask(null);
            notify("Could not load task details.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void loadTask();
    }, [id]);

    const beginEdit = () => {
        if (!task) return;

        setForm({
            title: task.title,
            description: task.description,
            priority: task.priority,
            status: task.status,
            progress: task.progress,
            startDate: task.startDate,
            dueDate: task.dueDate,
        });

        setEditing(true);
    };

    const addHistory = (action: string, details: string) => {
        if (!id) return;

        const entry: ActivityEntry = {
            id: crypto.randomUUID(),
            action,
            details,
            date: new Date().toISOString(),
        };

        saveActivity(id, entry);
        setHistory((current) => [entry, ...current]);
    };

    const handleSave = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!task || !taskDto || !form.title.trim()) return;

        if (!form.startDate || !form.dueDate) {
            notify("Start date and due date are required.");
            return;
        }

        if (form.startDate > form.dueDate) {
            notify("Start date cannot be after due date.");
            return;
        }

        const progress = Math.max(0, Math.min(100, Number(form.progress) || 0));

        const effectiveStatus =
            form.status === "Completed" || progress >= 100
                ? "Completed"
                : form.status;

        const statusData = mapStatus(effectiveStatus, progress);

        const updateData: UpdateTaskRequest = {
            taskName: form.title.trim(),
            description: form.description.trim(),
            startDate: form.startDate,
            dueDate: form.dueDate,
            priority: form.priority === "Urgent" ? "Critical" : form.priority,
            assignedToId: taskDto.assignedToId ?? undefined,
            status: statusData.status,
            progressPercentage: statusData.progressPercentage,
        };

        setSaving(true);

        try {
            await taskService.update(task.id, updateData);

            const updatedDto: TaskApiDto = {
                ...taskDto,
                taskName: updateData.taskName,
                description: updateData.description,
                startDate: updateData.startDate,
                dueDate: updateData.dueDate,
                priority: updateData.priority,
                status: statusData.status,
                progressPercentage: statusData.progressPercentage,
            };

            setTaskDto(updatedDto);
            setTask(mapTask(updatedDto));

            addHistory(
                "Task updated",
                "Task details and progress were updated."
            );

            setEditing(false);
            notify("Task details saved.");
        } catch (error) {
            console.error("Task update failed:", error);
            notify("Could not update task. Check your permissions and inputs.");
        } finally {
            setSaving(false);
        }
    };

    const handleStatusChange = async (status: TaskStatus) => {
        if (!task || !taskDto) return;

        const statusData = mapStatus(
            status,
            status === "Completed"
                ? 100
                : status === "Review"
                    ? 90
                    : status === "In Progress"
                        ? 50
                        : 0
        );

        const updateData: UpdateTaskRequest = {
            taskName: task.title,
            description: task.description,
            startDate: task.startDate,
            dueDate: task.dueDate,
            priority: task.priority === "Urgent" ? "Critical" : task.priority,
            assignedToId: taskDto.assignedToId ?? undefined,
            status: statusData.status,
            progressPercentage: statusData.progressPercentage,
        };

        try {
            await taskService.update(task.id, updateData);

            const updatedDto: TaskApiDto = {
                ...taskDto,
                status: statusData.status,
                progressPercentage: statusData.progressPercentage,
            };

            setTaskDto(updatedDto);
            setTask(mapTask(updatedDto));

            addHistory(
                "Status changed",
                `Status changed to ${status}; progress set to ${statusData.progressPercentage}%.`
            );

            notify(`Task moved to ${status}.`);
        } catch (error) {
            console.error("Status update failed:", error);
            notify("Could not update task status.");
        }
    };

    const handleDelete = async () => {
        if (
            !task ||
            !window.confirm(`Delete "${task.title}"? This cannot be undone.`)
        ) return;

        setDeleting(true);

        try {
            await taskService.delete(task.id);

            if (id) {
                localStorage.removeItem(activityKey(id));
            }

            navigate("/tasks", { replace: true });
        } catch (error) {
            console.error("Task deletion failed:", error);
            notify("Could not delete task.");
        } finally {
            setDeleting(false);
        }
    };

    if (loading) {
        return (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                Loading task details...
            </div>
        );
    }

    if (!task || !taskDto) {
        return (
            <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                    <FolderKanban size={25} />
                </div>

                <h1 className="mt-4 text-xl font-bold text-slate-900">
                    Task not found
                </h1>

                <p className="mt-2 text-sm text-slate-500">
                    This task may have been deleted or you may not have permission to view it.
                </p>

                <Link
                    to="/tasks"
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                    <ArrowLeft size={16} />
                    Back to tasks
                </Link>
            </div>
        );
    }

    const overdue = isOverdue(task);

    return (
        <div className="bt-root mx-auto min-w-0 max-w-6xl space-y-6 pb-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <Link
                    to="/tasks"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-blue-700"
                >
                    <ArrowLeft size={16} />
                    Back to Tasks
                </Link>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={beginEdit}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:border-blue-200 hover:text-blue-700"
                    >
                        <Edit3 size={16} />
                        Edit Task
                    </button>

                    <button
                        type="button"
                        onClick={() => void handleDelete()}
                        disabled={deleting}
                        className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-semibold text-rose-600 shadow-sm hover:bg-rose-50 disabled:opacity-50"
                    >
                        <Trash2 size={16} />
                        {deleting ? "Deleting..." : "Delete"}
                    </button>
                </div>
            </div>

            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-100 bg-gradient-to-r from-slate-900 to-slate-800 px-6 py-7 text-white sm:px-8">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">
                            {task.project}
                        </span>

                        <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">
                            {task.priority} priority
                        </span>
                    </div>

                    <h1 className="mt-4 max-w-3xl text-2xl font-bold tracking-tight sm:text-3xl">
                        {task.title}
                    </h1>

                    <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-300">
                        {task.description || "No description provided."}
                    </p>
                </div>

                <div className="grid gap-6 p-6 sm:grid-cols-2 sm:p-8">
                    <div className="sm:col-span-2">
                        <div className="mb-2 flex items-center justify-between">
                            <span className="text-sm font-semibold text-slate-700">
                                Task progress
                            </span>

                            <span className="text-lg font-bold tabular-nums text-blue-700">
                                {task.progress}%
                            </span>
                        </div>

                        <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                            <div
                                className="h-full rounded-full bg-blue-600 transition-all"
                                style={{ width: `${task.progress}%` }}
                            />
                        </div>
                    </div>

                    <InfoItem
                        icon={<FolderKanban size={17} />}
                        label="Project"
                        value={task.project}
                    />

                    <InfoItem
                        icon={<UserRound size={17} />}
                        label="Assigned to"
                        value={task.assignee}
                    />

                    <InfoItem
                        icon={<CalendarDays size={17} />}
                        label="Start date"
                        value={formatDate(task.startDate)}
                    />

                    <InfoItem
                        icon={<Clock3 size={17} />}
                        label="Due date"
                        value={formatDate(task.dueDate)}
                        valueClass={overdue ? "text-rose-600" : undefined}
                    />

                    <div className="sm:col-span-2">
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Update task status
                        </label>

                        <div className="flex flex-wrap gap-2">
                            {(["To Do", "In Progress", "Review", "Completed"] as TaskStatus[]).map((status) => (
                                <button
                                    key={status}
                                    type="button"
                                    onClick={() => void handleStatusChange(status)}
                                    className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${task.status === status
                                            ? "border-blue-600 bg-blue-600 text-white shadow-sm"
                                            : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-700"
                                        }`}
                                >
                                    {status}
                                </button>
                            ))}
                        </div>

                        <p className="mt-2 text-xs text-slate-400">
                            Changing status also updates the progress percentage.
                        </p>
                    </div>
                </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <div className="flex items-center gap-2">
                    <HistoryIcon size={18} className="text-blue-600" />
                    <h2 className="text-lg font-bold text-slate-900">
                        Activity history
                    </h2>
                </div>

                <p className="mt-2 text-xs text-slate-400">
                    Activity history is currently stored in this browser only.
                </p>

                {history.length === 0 ? (
                    <div className="mt-5 rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-400">
                        No local activity recorded yet.
                    </div>
                ) : (
                    <div className="mt-5 space-y-5">
                        {history.map((entry) => (
                            <div key={entry.id} className="flex gap-3">
                                <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                                    <CheckCircle2 size={16} />
                                </span>

                                <div className="min-w-0 flex-1 border-b border-slate-100 pb-4 last:border-0">
                                    <p className="text-sm font-semibold text-slate-800">
                                        {entry.action}
                                    </p>

                                    <p className="mt-1 text-sm text-slate-500">
                                        {entry.details}
                                    </p>

                                    <p className="mt-1 text-xs text-slate-400">
                                        {new Date(entry.date).toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {editing && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) setEditing(false);
                    }}
                >
                    <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                            <div>
                                <h2 className="text-xl font-bold text-slate-900">
                                    Edit Task
                                </h2>

                                <p className="mt-1 text-sm text-slate-500">
                                    Update task details and progress.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setEditing(false)}
                                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                                aria-label="Close edit form"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSave} className="space-y-5 p-6">
                            <FormField label="Task title">
                                <input
                                    required
                                    value={form.title}
                                    onChange={(event) =>
                                        setForm({ ...form, title: event.target.value })
                                    }
                                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                                />
                            </FormField>

                            <FormField label="Description">
                                <textarea
                                    rows={3}
                                    value={form.description}
                                    onChange={(event) =>
                                        setForm({ ...form, description: event.target.value })
                                    }
                                    className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                />
                            </FormField>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <FormField label="Project">
                                    <input
                                        readOnly
                                        value={task.project}
                                        className="w-full rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-sm text-slate-500 outline-none"
                                    />
                                </FormField>

                                <FormField label="Assignee">
                                    <input
                                        readOnly
                                        value={task.assignee}
                                        className="w-full rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-sm text-slate-500 outline-none"
                                    />
                                </FormField>

                                <FormField label="Priority">
                                    <select
                                        value={form.priority}
                                        onChange={(event) =>
                                            setForm({
                                                ...form,
                                                priority: event.target.value as TaskPriority,
                                            })
                                        }
                                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                                    >
                                        {(["Low", "Medium", "High", "Urgent"] as TaskPriority[]).map((priority) => (
                                            <option key={priority} value={priority}>
                                                {priority}
                                            </option>
                                        ))}
                                    </select>
                                </FormField>

                                <FormField label="Status">
                                    <select
                                        value={form.status}
                                        onChange={(event) => {
                                            const status = event.target.value as TaskStatus;

                                            const suggestedProgress =
                                                status === "Completed" ? 100 :
                                                    status === "Review" ? 90 :
                                                        status === "In Progress" ? 50 : 0;

                                            setForm({
                                                ...form,
                                                status,
                                                progress: suggestedProgress,
                                            });
                                        }}
                                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                                    >
                                        {(["To Do", "In Progress", "Review", "Completed"] as TaskStatus[]).map((status) => (
                                            <option key={status} value={status}>
                                                {status}
                                            </option>
                                        ))}
                                    </select>
                                </FormField>

                                <FormField label="Start date">
                                    <input
                                        required
                                        type="date"
                                        value={form.startDate}
                                        onChange={(event) =>
                                            setForm({ ...form, startDate: event.target.value })
                                        }
                                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                                    />
                                </FormField>

                                <FormField label="Due date">
                                    <input
                                        required
                                        type="date"
                                        value={form.dueDate}
                                        onChange={(event) =>
                                            setForm({ ...form, dueDate: event.target.value })
                                        }
                                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                                    />
                                </FormField>
                            </div>

                            <div>
                                <div className="mb-2 flex items-center justify-between">
                                    <label className="text-sm font-semibold text-slate-700">
                                        Progress percentage
                                    </label>

                                    <span className="font-bold text-blue-700">
                                        {form.progress}%
                                    </span>
                                </div>

                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    step="5"
                                    value={form.progress}
                                    onChange={(event) =>
                                        setForm({
                                            ...form,
                                            progress: Number(event.target.value),
                                        })
                                    }
                                    className="w-full accent-blue-600"
                                />
                            </div>

                            <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                                <button
                                    type="button"
                                    onClick={() => setEditing(false)}
                                    className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                                >
                                    <Save size={16} />
                                    {saving ? "Saving..." : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {toast && (
                <div className="fixed bottom-6 right-6 z-[120] rounded-xl bg-slate-900 px-5 py-4 text-sm font-medium text-white shadow-2xl">
                    {toast}
                </div>
            )}
        </div>
    );
}

function InfoItem({
    icon,
    label,
    value,
    valueClass,
}: {
    icon: ReactNode;
    label: string;
    value: string;
    valueClass?: string;
}) {
    return (
        <div className="flex items-start gap-3">
            <span className="mt-0.5 text-slate-400">{icon}</span>
            <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    {label}
                </p>
                <p className={`mt-1 text-sm font-semibold text-slate-700 ${valueClass ?? ""}`}>
                    {value}
                </p>
            </div>
        </div>
    );
}

function FormField({
    label,
    children,
}: {
    label: string;
    children: ReactNode;
}) {
    return (
        <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
                {label}
            </label>
            {children}
        </div>
    );
}

export default TaskDetails;
