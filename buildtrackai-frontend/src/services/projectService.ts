
import api from "../lib/api";

export interface ProjectApiDto {
    id: string;
    projectName: string;
    description?: string | null;
    clientName: string;
    location: string;
    startDate: string;
    expectedEndDate: string;
    estimatedBudget: number;
    status: string;
    imageUrl?: string | null;
    createdById: string;
    createdByName: string;
    createdAt: string;
    updatedAt?: string | null;
}

export interface CreateProjectRequest {
    projectName: string;
    description?: string;
    clientName: string;
    location: string;
    startDate: string;
    expectedEndDate: string;
    estimatedBudget: number;
}
export interface UpdateProjectRequest {
    projectName: string;
    description?: string;
    clientName: string;
    location: string;
    startDate: string;
    expectedEndDate: string;
    estimatedBudget: number;
    status: string;
}

interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data: T;
}

const projectService = {
    async getAll(): Promise<ProjectApiDto[]> {
        const response = await api.get<ApiResponse<ProjectApiDto[]>>(
            "/Project"
        );

        return response.data.data;
    },

    async getById(id: string): Promise<ProjectApiDto> {
        const response = await api.get<ApiResponse<ProjectApiDto>>(
            `/Project/${id}`
        );
        return response.data.data;
    },

    async create(data: CreateProjectRequest): Promise<ProjectApiDto> {
        const response = await api.post<ApiResponse<ProjectApiDto>>(
            "/Project",
            data
        );
    
        return response.data.data;
    },
    async update(id: string, data: UpdateProjectRequest): Promise<void> {
        await api.put(`/Project/${id}`, data);
    },
    async delete(id: string): Promise<void> {
        await api.delete(`/Project/${id}`);
    },
    async uploadImage(id: string, file: File): Promise<void> {
        const formData = new FormData();
        formData.append("file", file);

        await api.post(`/Project/${id}/image`, formData);
    },
};

export default projectService;
