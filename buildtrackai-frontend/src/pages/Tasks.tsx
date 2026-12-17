
import {
    useEffect,
    useMemo,
    useState,
    type FormEvent,
} from "react";
import { useNavigate } from "react-router-dom";
import {
    Activity,
    AlertCircle,
    CalendarDays,
    CheckCircle2,
    Filter,
    LayoutGrid,
    List,
    Pencil,
    Plus,
    Search,
    Trash2,
    X,
    ClipboardList,
    FolderKanban,
} from "lucide-react";

import taskService, {
    type TaskApiDto,
    type CreateTaskRequest,
    type UpdateTaskRequest,
} from "../services/taskService";
import projectService, {
    type ProjectApiDto,
} from "../services/projectService";
import projectMemberService, {
    type ProjectMemberApiDto,
} from "../services/projectMemberService";

type TaskStatus = "To Do" | "In Progress" | "Review" | "Completed";
type TaskPriority = "Low" | "Medium" | "High" | "Urgent";

type AssigneeOption = {
    userId: string;
    fullName: string;
    email: string;
};

type Task = {
    id: string;
    projectId: string;
    title: string;
    description: string;
    project: string;
    assignee: string;
    assigneeId: string;
    priority: TaskPriority;
    status: TaskStatus;
    startDate: string;
    dueDate: string;
    progress: number;
};

const STATUSES: TaskStatus[] = ["To Do", "In Progress", "Review", "Completed"];
const PRIORITIES: TaskPriority[] = ["Low", "Medium", "High", "Urgent"];

const priorityStyles: Record<TaskPriority, string> = {
    Low: "bg-slate-100 text-slate-600",
    Medium: "bg-blue-50 text-blue-700",
    High: "bg-amber-50 text-amber-700",
    Urgent: "bg-rose-50 text-rose-700",
};

const statusStyles: Record<TaskStatus, string> = {
    "To Do": "bg-slate-100 text-slate-700",
    "In Progress": "bg-blue-50 text-blue-700",
    Review: "bg-violet-50 text-violet-700",
    Completed: "bg-emerald-50 text-emerald-700",
};

const emptyForm = {
    title: "",
    description: "",
    projectId: "",
    assigneeId: "",
    priority: "Medium" as TaskPriority,
    status: "To Do" as TaskStatus,
    startDate: "",
    dueDate: "",
};

function mapBackendStatus(status: string, progress: number): TaskStatus {
    switch (status) {
        case "InProgress":
            return progress >= 80 ? "Review" : "In Progress";
        case "Completed":
            return "Completed";
        case "Pending":
        case "OnHold":
        case "Cancelled":
        default:
            return "To Do";
    }
}

function mapFrontendStatus(status: TaskStatus): {
    status: string;
    progressPercentage: number;
} {
    switch (status) {
        case "In Progress":
            return { status: "InProgress", progressPercentage: 50 };
        case "Review":
            return { status: "InProgress", progressPercentage: 90 };
        case "Completed":
            return { status: "Completed", progressPercentage: 100 };
        default:
            return { status: "Pending", progressPercentage: 0 };
    }
}

function mapBackendPriority(priority: string): TaskPriority {
    return priority === "Critical" ? "Urgent" : priority as TaskPriority;
}

function mapFrontendPriority(priority: TaskPriority): string {
    return priority === "Urgent" ? "Critical" : priority;
}

function toDateInput(value: string | null | undefined): string {
    if (!value) return "";
    return value.slice(0, 10);
}

function mapApiTask(dto: TaskApiDto): Task {
    return {
        id: dto.id,
        projectId: dto.projectId,
        title: dto.taskName,
        description: dto.description ?? "",
        project: dto.projectName,
        assignee: dto.assignedToName ?? "Unassigned",
        assigneeId: dto.assignedToId ?? "",
        priority: mapBackendPriority(dto.priority),
        status: mapBackendStatus(dto.status, dto.progressPercentage),
        startDate: toDateInput(dto.startDate),
        dueDate: toDateInput(dto.dueDate),
        progress: dto.progressPercentage,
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

function isOverdue(task: Task) {
    if (task.status === "Completed" || !task.dueDate) return false;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return new Date(`${task.dueDate}T00:00:00`) < today;
}

function Tasks() {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [projects, setProjects] = useState<ProjectApiDto[]>([]);
    const [members, setMembers] = useState<AssigneeOption[]>([]);
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [membersLoading, setMembersLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    const [view, setView] = useState<"board" | "list">("board");
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [priorityFilter, setPriorityFilter] = useState("All");

    const [showModal, setShowModal] = useState(false);
    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const [toast, setToast] = useState("");
    const [form, setForm] = useState(emptyForm);

    const showToast = (message: string) => {
        setToast(message);
        window.setTimeout(() => setToast(""), 2600);
    };

    const refreshTasks = async (projectList: ProjectApiDto[]) => {
        if (projectList.length === 0) {
            setTasks([]);
            return;
        }

        const results = await Promise.allSettled(
            projectList.map((project) => taskService.getByProject(project.id))
        );

        const allTasks: Task[] = [];

        results.forEach((result) => {
            if (result.status === "fulfilled") {
                allTasks.push(...result.value.map(mapApiTask));
            } else {
                console.error("Could not load tasks for a project:", result.reason);
            }
        });

        setTasks(allTasks);
    };

    const loadInitialData = async () => {
        setLoading(true);

        try {
            const projectList = await projectService.getAll();

            setProjects(projectList);
            await refreshTasks(projectList);
        } catch (error) {
            console.error("Failed to load task data:", error);
            showToast("Failed to load projects and tasks.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void loadInitialData();
    }, []);

    const loadMembers = async (projectId: string) => {
        setMembers([]);
        setForm((current) => ({ ...current, assigneeId: "" }));

        if (!projectId) return;

        setMembersLoading(true);

        try {
            const project = projects.find((item) => item.id === projectId);

            const memberList: ProjectMemberApiDto[] =
                await projectMemberService.getByProject(projectId);

            const options: AssigneeOption[] = [];

            // Project creator / owner
            if (project?.createdById) {
                options.push({
                    userId: project.createdById,
                    fullName: project.createdByName || "Project Owner",
                    email: "",
                });
            }

            // Project members
            memberList.forEach((member) => {
                if (!options.some((item) => item.userId === member.userId)) {
                    options.push({
                        userId: member.userId,
                        fullName: member.fullName,
                        email: member.email,
                    });
                }
            });

            setMembers(options);
        } catch (error) {
            console.error("Failed to load project members:", error);
            showToast("Could not load project members.");
        } finally {
            setMembersLoading(false);
        }
    };

    const filteredTasks = useMemo(() => {
        const term = search.trim().toLowerCase();

        return tasks.filter((task) => {
            const matchesSearch =
                !term ||
                task.title.toLowerCase().includes(term) ||
                task.project.toLowerCase().includes(term) ||
                task.assignee.toLowerCase().includes(term);

            const matchesStatus =
                statusFilter === "All" || task.status === statusFilter;

            const matchesPriority =
                priorityFilter === "All" || task.priority === priorityFilter;

            return matchesSearch && matchesStatus && matchesPriority;
        });
    }, [tasks, search, statusFilter, priorityFilter]);

    const stats = useMemo(() => ({
        total: tasks.length,
        inProgress: tasks.filter((task) =>
            task.status === "In Progress" || task.status === "Review"
        ).length,
        completed: tasks.filter((task) => task.status === "Completed").length,
        overdue: tasks.filter(isOverdue).length,
    }), [tasks]);

    const openCreate = () => {
        setEditingTask(null);
        setForm({
            ...emptyForm,
            projectId: projects[0]?.id ?? "",
        });
        setMembers([]);
        setShowModal(true);

        if (projects[0]?.id) {
            void loadMembers(projects[0].id);
        }
    };

    const openEdit = (task: Task) => {
        setEditingTask(task);
        setForm({
            title: task.title,
            description: task.description,
            projectId: task.projectId,
            assigneeId: task.assigneeId,
            priority: task.priority,
            status: task.status,
            startDate: task.startDate,
            dueDate: task.dueDate,
        });

        setShowModal(true);
        void loadMembers(task.projectId);

        // Keep the currently assigned user selected while members load.
        setForm((current) => ({
            ...current,
            title: task.title,
            description: task.description,
            projectId: task.projectId,
            assigneeId: task.assigneeId,
            priority: task.priority,
            status: task.status,
            startDate: task.startDate,
            dueDate: task.dueDate,
        }));
    };

    const handleProjectChange = async (projectId: string) => {
        setForm((current) => ({
            ...current,
            projectId,
            assigneeId: "",
        }));

        await loadMembers(projectId);
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (
            !form.title.trim() ||
            !form.projectId ||
            !form.assigneeId ||
            !form.startDate ||
            !form.dueDate
        ) {
            showToast("Please complete all required fields.");
            return;
        }

        if (form.startDate > form.dueDate) {
            showToast("Start date cannot be after due date.");
            return;
        }

        const statusData = mapFrontendStatus(form.status);

        setSaving(true);

        try {
            if (editingTask) {
                const updateData: UpdateTaskRequest = {
                    taskName: form.title.trim(),
                    description: form.description.trim(),
                    startDate: form.startDate,
                    dueDate: form.dueDate,
                    priority: mapFrontendPriority(form.priority),
                    assignedToId: form.assigneeId,
                    status: statusData.status,
                    progressPercentage: statusData.progressPercentage,
                };

                await taskService.update(editingTask.id, updateData);
                showToast("Task updated successfully.");
            } else {
                const createData: CreateTaskRequest = {
                    projectId: form.projectId,
                    taskName: form.title.trim(),
                    description: form.description.trim(),
                    startDate: form.startDate,
                    dueDate: form.dueDate,
                    priority: mapFrontendPriority(form.priority),
                    assignedToId: form.assigneeId,
                };

                await taskService.create(createData);
                showToast("Task created successfully.");
            }

            setShowModal(false);
            setEditingTask(null);
            setForm(emptyForm);

            await refreshTasks(projects);
        } catch (error) {
            console.error("Task save failed:", error);
            showToast("Could not save task. Please check your access and inputs.");
        } finally {
            setSaving(false);
        }
    };
    const openDetails = (task: Task) => {
        navigate(`/tasks/${task.id}`);
    };
    const deleteTask = async (task: Task) => {

        if (!window.confirm(`Delete "${task.title}"?`)) return;

        try {
            await taskService.delete(task.id);
            setTasks((current) =>
                current.filter((item) => item.id !== task.id)
            );
            showToast("Task deleted.");
        } catch (error) {
            console.error("Task deletion failed:", error);
            showToast("Could not delete task.");
        }
    };

    const moveTask = async (task: Task, status: TaskStatus) => {
        const statusData = mapFrontendStatus(status);

        const updateData: UpdateTaskRequest = {
            taskName: task.title,
            description: task.description,
            startDate: task.startDate,
            dueDate: task.dueDate,
            priority: mapFrontendPriority(task.priority),
            assignedToId: task.assigneeId,
            status: statusData.status,
            progressPercentage: statusData.progressPercentage,
        };

        try {
            await taskService.update(task.id, updateData);

            setTasks((current) =>
                current.map((item) =>
                    item.id === task.id
                        ? { ...item, status, progress: statusData.progressPercentage }
                        : item
                )
            );

            showToast(`Task moved to ${status}.`);
        } catch (error) {
            console.error("Task status update failed:", error);
            showToast("Could not update task status.");
        }
    };

    const TaskCard = ({ task }: { task: Task }) => (
        <article className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md">
            <div className="flex items-start justify-between gap-3">
                <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${priorityStyles[task.priority]}`}>
                    {task.priority} priority
                </span>

                <div className="flex items-center gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                    <button
                        type="button"
                        onClick={() => openDetails(task)}
                        className="mt-3 block w-full text-left"
                    >
                        <Pencil size={15} />
                    </button>

                    <button
                        type="button"
                        onClick={() => void deleteTask(task)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        aria-label="Delete task"
                    >
                        <Trash2 size={15} />
                    </button>
                </div>
            </div>

            <button
                type="button"
                onClick={() => openDetails(task)}
                className="text-left"
            >
                <h3 className="font-semibold leading-6 text-slate-900 transition group-hover:text-blue-700">
                    {task.title}
                </h3>

                <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">
                    {task.description || "No description provided."}
                </p>
            </button>

            <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
                <FolderKanban size={14} className="shrink-0 text-slate-400" />
                <span className="truncate">{task.project}</span>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <div className="flex min-w-0 items-center gap-2">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[10px] font-bold text-blue-700">
                        {task.assignee.split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase()}
                    </span>

                    <span className="truncate text-xs font-medium text-slate-600">
                        {task.assignee}
                    </span>
                </div>

                <span className={`flex shrink-0 items-center gap-1 text-xs ${isOverdue(task) ? "font-semibold text-rose-600" : "text-slate-500"}`}>
                    <CalendarDays size={13} />
                    {formatDate(task.dueDate)}
                </span>
            </div>

            <div className="mt-3">
                <select
                    aria-label={`Change status for ${task.title}`}
                    value={task.status}
                    onChange={(event) =>
                        void moveTask(task, event.target.value as TaskStatus)
                    }
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-600 outline-none focus:border-blue-400"
                >
                    {STATUSES.map((status) => (
                        <option key={status} value={status}>{status}</option>
                    ))}
                </select>
            </div>
        </article>
    );

    return (
        <div className="bt-root min-w-0 space-y-6 pb-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">
                        <ClipboardList size={14} />
                        Work Management
                    </div>

                    <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                        Task Management
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Plan work, assign responsibilities, and track site execution.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={openCreate}
                    disabled={projects.length === 0}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1769e0] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <Plus size={17} />
                    Create Task
                </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-500">Total Tasks</p>
                        <span className="rounded-xl bg-blue-50 p-2.5 text-blue-600"><ClipboardList size={19} /></span>
                    </div>
                    <p className="mt-4 text-2xl font-bold text-slate-900">{stats.total}</p>
                    <p className="mt-1 text-xs text-slate-400">Across accessible projects</p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-500">In Progress</p>
                        <span className="rounded-xl bg-amber-50 p-2.5 text-amber-600"><Activity size={19} /></span>
                    </div>
                    <p className="mt-4 text-2xl font-bold text-slate-900">{stats.inProgress}</p>
                    <p className="mt-1 text-xs text-slate-400">Currently being worked on</p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-500">Completed</p>
                        <span className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600"><CheckCircle2 size={19} /></span>
                    </div>
                    <p className="mt-4 text-2xl font-bold text-slate-900">{stats.completed}</p>
                    <p className="mt-1 text-xs text-slate-400">Successfully finished</p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-500">Overdue</p>
                        <span className="rounded-xl bg-rose-50 p-2.5 text-rose-600"><AlertCircle size={19} /></span>
                    </div>
                    <p className="mt-4 text-2xl font-bold text-slate-900">{stats.overdue}</p>
                    <p className="mt-1 text-xs text-slate-400">Past due date and unfinished</p>
                </div>
            </div>

            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                    <div className="relative min-w-0 flex-1 xl:max-w-md">
                        <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search tasks, projects, or assignees..."
                            className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3">
                            <Filter size={15} className="text-slate-400" />
                            <select
                                value={statusFilter}
                                onChange={(event) => setStatusFilter(event.target.value)}
                                className="bg-transparent py-3 text-sm text-slate-600 outline-none"
                            >
                                <option value="All">All statuses</option>
                                {STATUSES.map((status) => (
                                    <option key={status} value={status}>{status}</option>
                                ))}
                            </select>
                        </div>

                        <select
                            value={priorityFilter}
                            onChange={(event) => setPriorityFilter(event.target.value)}
                            className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-600 outline-none focus:border-blue-400"
                        >
                            <option value="All">All priorities</option>
                            {PRIORITIES.map((priority) => (
                                <option key={priority} value={priority}>{priority} priority</option>
                            ))}
                        </select>

                        <div className="flex rounded-xl border border-slate-200 p-1">
                            <button
                                type="button"
                                onClick={() => setView("board")}
                                className={`rounded-lg p-2 ${view === "board" ? "bg-blue-50 text-blue-700" : "text-slate-400 hover:bg-slate-50"}`}
                                aria-label="Board view"
                            >
                                <LayoutGrid size={18} />
                            </button>

                            <button
                                type="button"
                                onClick={() => setView("list")}
                                className={`rounded-lg p-2 ${view === "list" ? "bg-blue-50 text-blue-700" : "text-slate-400 hover:bg-slate-50"}`}
                                aria-label="List view"
                            >
                                <List size={18} />
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {loading ? (
                <div className="rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center text-sm text-slate-500">
                    Loading tasks...
                </div>
            ) : projects.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">
                    <FolderKanban className="mx-auto mb-3 text-slate-400" size={32} />
                    <p className="font-semibold text-slate-700">No projects available</p>
                    <p className="mt-1 text-sm text-slate-500">
                        Create or join a project before adding tasks.
                    </p>
                </div>
            ) : view === "board" ? (
                <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-4">
                    {STATUSES.map((status) => {
                        const columnTasks = filteredTasks.filter(
                            (task) => task.status === status
                        );

                        return (
                            <section key={status} className="min-w-0 rounded-2xl bg-slate-100/80 p-3 sm:p-4">
                                <div className="mb-4 flex items-center justify-between gap-2 px-1">
                                    <div className="flex items-center gap-2">
                                        <span className={`h-2.5 w-2.5 rounded-full ${status === "To Do" ? "bg-slate-400" : status === "In Progress" ? "bg-blue-500" : status === "Review" ? "bg-violet-500" : "bg-emerald-500"}`} />
                                        <h2 className="text-sm font-bold text-slate-800">{status}</h2>
                                        <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-500">
                                            {columnTasks.length}
                                        </span>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={openCreate}
                                        className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-blue-600"
                                        aria-label={`Add task to ${status}`}
                                    >
                                        <Plus size={16} />
                                    </button>
                                </div>

                                <div className="space-y-3">
                                    {columnTasks.map((task) => (
                                        <TaskCard key={task.id} task={task} />
                                    ))}

                                    {columnTasks.length === 0 && (
                                        <div className="rounded-xl border border-dashed border-slate-300 px-3 py-8 text-center text-xs text-slate-400">
                                            No tasks in this column
                                        </div>
                                    )}
                                </div>
                            </section>
                        );
                    })}
                </div>
            ) : (
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[900px] text-left">
                            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                                <tr>
                                    <th className="px-5 py-4 font-semibold">Task</th>
                                    <th className="px-5 py-4 font-semibold">Project</th>
                                    <th className="px-5 py-4 font-semibold">Assignee</th>
                                    <th className="px-5 py-4 font-semibold">Priority</th>
                                    <th className="px-5 py-4 font-semibold">Due Date</th>
                                    <th className="px-5 py-4 font-semibold">Status</th>
                                    <th className="px-5 py-4 text-right font-semibold">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {filteredTasks.map((task) => (
                                    <tr key={task.id} className="transition hover:bg-slate-50/80">
                                        <td className="px-5 py-4">
                                            <button
                                                type="button"
                                                onClick={() => openEdit(task)}
                                                className="text-left"
                                            >
                                                <p className="text-sm font-semibold text-slate-800 hover:text-blue-700">
                                                    {task.title}
                                                </p>
                                                <p className="mt-1 max-w-xs truncate text-xs text-slate-400">
                                                    {task.description}
                                                </p>
                                            </button>
                                        </td>

                                        <td className="px-5 py-4 text-sm text-slate-600">{task.project}</td>
                                        <td className="px-5 py-4 text-sm text-slate-600">{task.assignee}</td>

                                        <td className="px-5 py-4">
                                            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${priorityStyles[task.priority]}`}>
                                                {task.priority}
                                            </span>
                                        </td>

                                        <td className={`px-5 py-4 text-sm ${isOverdue(task) ? "font-semibold text-rose-600" : "text-slate-600"}`}>
                                            {formatDate(task.dueDate)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[task.status]}`}>
                                                {task.status}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex justify-end gap-1">
                                                <button
                                                    type="button"
                                                    onClick={() => openEdit(task)}
                                                    className="rounded-lg p-2 text-slate-400 hover:bg-blue-50 hover:text-blue-600"
                                                    aria-label="Edit task"
                                                >
                                                    <Pencil size={15} />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => void deleteTask(task)}
                                                    className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                                                    aria-label="Delete task"
                                                >
                                                    <Trash2 size={15} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                                {filteredTasks.length === 0 && (
                                    <tr>
                                        <td colSpan={7} className="px-5 py-12 text-center text-sm text-slate-400">
                                            No tasks match your filters.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            )}

            {showModal && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) setShowModal(false);
                    }}
                >
                    <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                            <div>
                                <h2 className="text-xl font-bold text-slate-900">
                                    {editingTask ? "Edit Task" : "Create New Task"}
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Add task details and assign responsibility.
                                </p>
                            </div>

                            <button
                                type="button"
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
                                    Task Title *
                                </label>
                                <input
                                    required
                                    value={form.title}
                                    onChange={(event) =>
                                        setForm({ ...form, title: event.target.value })
                                    }
                                    placeholder="e.g. Inspect foundation reinforcement"
                                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Description
                                </label>
                                <textarea
                                    rows={3}
                                    value={form.description}
                                    onChange={(event) =>
                                        setForm({ ...form, description: event.target.value })
                                    }
                                    placeholder="Describe the work that needs to be completed..."
                                    className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                />
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Project *
                                    </label>
                                    <select
                                        required
                                        value={form.projectId}
                                        disabled={!!editingTask}
                                        onChange={(event) =>
                                            void handleProjectChange(event.target.value)
                                        }
                                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 disabled:bg-slate-100"
                                    >
                                        <option value="">Select project</option>
                                        {projects.map((project) => (
                                            <option key={project.id} value={project.id}>
                                                {project.projectName}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Assign To *
                                    </label>
                                    <select
                                        required
                                        value={form.assigneeId}
                                        onChange={(event) =>
                                            setForm({ ...form, assigneeId: event.target.value })
                                        }
                                        disabled={membersLoading || !form.projectId}
                                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 disabled:bg-slate-100"
                                    >
                                        <option value="">
                                            {membersLoading ? "Loading members..." : "Select team member"}
                                        </option>
                                        {members.map((member) => (
                                            <option key={member.userId} value={member.userId}>
                                                {member.fullName}
                                                {member.email ? ` (${member.email})` : ""}
                                            </option>
                                        ))}
                                        {form.assigneeId &&
                                            !members.some((member) => member.userId === form.assigneeId) && (
                                                <option value={form.assigneeId}>
                                                    {editingTask?.assignee ?? "Current assignee"}
                                                </option>
                                            )}
                                    </select>
                                </div>
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Priority
                                    </label>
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
                                        {PRIORITIES.map((priority) => (
                                            <option key={priority} value={priority}>
                                                {priority}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Status
                                    </label>
                                    <select
                                        value={form.status}
                                        onChange={(event) =>
                                            setForm({
                                                ...form,
                                                status: event.target.value as TaskStatus,
                                            })
                                        }
                                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                                    >
                                        {STATUSES.map((status) => (
                                            <option key={status} value={status}>
                                                {status}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Start Date *
                                    </label>
                                    <input
                                        required
                                        type="date"
                                        value={form.startDate}
                                        onChange={(event) =>
                                            setForm({ ...form, startDate: event.target.value })
                                        }
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Due Date *
                                    </label>
                                    <input
                                        required
                                        type="date"
                                        value={form.dueDate}
                                        onChange={(event) =>
                                            setForm({ ...form, dueDate: event.target.value })
                                        }
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                    />
                                </div>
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
                                    disabled={saving || membersLoading}
                                    className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingTask
                                            ? "Save Changes"
                                            : "Create Task"}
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

export default Tasks;
