
import api from "../lib/api";

export interface TaskApiDto {
    id: string;
    projectId: string;
    projectName: string;
    taskName: string;
    description?: string | null;
    startDate: string;
    dueDate: string;
    completedAt?: string | null;
    priority: string;
    status: string;
    progressPercentage: number;
    assignedToId?: string | null;
    assignedToName?: string | null;
    createdById: string;
    createdByName: string;
    createdAt: string;
    updatedAt?: string | null;
}

export interface CreateTaskRequest {
    projectId: string;
    taskName: string;
    description?: string;
    startDate: string;
    dueDate: string;
    priority: string;
    assignedToId?: string;
}

export interface UpdateTaskRequest extends Omit<CreateTaskRequest, "projectId"> {
    status: string;
    progressPercentage: number;
}

interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data: T;
}

const taskService = {
    async getByProject(projectId: string): Promise<TaskApiDto[]> {
        const response = await api.get<ApiResponse<TaskApiDto[]>>(
            `/project-tasks/project/${projectId}`
        );
        return response.data.data;
    },

    async getById(id: string): Promise<TaskApiDto> {
        const response = await api.get<ApiResponse<TaskApiDto>>(
            `/project-tasks/${id}`
        );
        return response.data.data;
    },

    async create(data: CreateTaskRequest): Promise<TaskApiDto> {
        const response = await api.post<ApiResponse<TaskApiDto>>(
            "/project-tasks",
            data
        );
        return response.data.data;
    },

    async update(id: string, data: UpdateTaskRequest): Promise<void> {
        await api.put(`/project-tasks/${id}`, data);
    },

    async delete(id: string): Promise<void> {
        await api.delete(`/project-tasks/${id}`);
    },
};

export default taskService;
