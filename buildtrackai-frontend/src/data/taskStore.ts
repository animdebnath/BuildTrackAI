
export type TaskStatus =
    | "To Do"
    | "In Progress"
    | "Review"
    | "Completed";

export type TaskPriority =
    | "Low"
    | "Medium"
    | "High"
    | "Urgent";

export type TaskActivity = {
    id: string;
    action: string;
    details: string;
    date: string;
};

export type Task = {
    id: string;
    title: string;
    description: string;
    project: string;
    assignee: string;
    priority: TaskPriority;
    status: TaskStatus;
    startDate: string;
    dueDate: string;
    progress: number;
    createdAt: string;
    updatedAt: string;
    activity: TaskActivity[];
};

export const STATUSES: TaskStatus[] = [
    "To Do",
    "In Progress",
    "Review",
    "Completed",
];

export const PRIORITIES: TaskPriority[] = [
    "Low",
    "Medium",
    "High",
    "Urgent",
];

export const STORAGE_KEY = "buildtrackai_tasks";

export function progressForStatus(status: TaskStatus): number {
    switch (status) {
        case "To Do":
            return 0;
        case "In Progress":
            return 50;
        case "Review":
            return 90;
        case "Completed":
            return 100;
        default:
            return 0;
    }
}

export function readTasks(): Task[] {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);

        if (!stored) return [];

        const parsed = JSON.parse(stored);

        if (!Array.isArray(parsed)) return [];

        return parsed.map((task: Partial<Task>) => ({
            id: task.id ?? crypto.randomUUID(),
            title: task.title ?? "Untitled Task",
            description: task.description ?? "",
            project: task.project ?? "",
            assignee: task.assignee ?? "",
            priority: task.priority ?? "Medium",
            status: task.status ?? "To Do",
            startDate: task.startDate ?? "",
            dueDate: task.dueDate ?? "",
            progress:
                typeof task.progress === "number"
                    ? task.progress
                    : progressForStatus(task.status ?? "To Do"),
            createdAt: task.createdAt ?? new Date().toISOString(),
            updatedAt: task.updatedAt ?? new Date().toISOString(),
            activity: task.activity ?? [],
        }));
    } catch (error) {
        console.error("Failed to read tasks:", error);
        return [];
    }
}

export function saveTasks(tasks: Task[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

export function formatDate(date: string): string {
    if (!date) return "Not set";

    return new Date(date).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

export function isOverdue(task: Task): boolean {
    if (task.status === "Completed" || !task.dueDate) {
        return false;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dueDate = new Date(task.dueDate);
    dueDate.setHours(0, 0, 0, 0);

    return dueDate < today;
}

export function addTaskActivity(
    task: Task,
    action: string,
    details: string
): Task {
    const newActivity: TaskActivity = {
        id: crypto.randomUUID(),
        action,
        details,
        date: new Date().toISOString(),
    };

    return {
        ...task,
        updatedAt: new Date().toISOString(),
        activity: [newActivity, ...(task.activity ?? [])],
    };
}
