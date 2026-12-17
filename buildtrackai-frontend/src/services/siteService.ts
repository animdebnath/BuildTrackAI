
import api from "../lib/api";

export interface SiteApiDto {
    id: string;
    projectId: string;
    projectName: string;
    siteName: string;
    location: string;
    description?: string | null;
    siteManagerId?: string | null;
    siteManagerName?: string | null;
    startDate: string;
    expectedEndDate: string;
    status: string;
    createdAt: string;
    updatedAt?: string | null;
}

export interface CreateSiteRequest {
    projectId: string;
    siteName: string;
    location: string;
    description?: string;
    siteManagerId?: string;
    startDate: string;
    expectedEndDate: string;
}

export interface UpdateSiteRequest {
    siteName: string;
    location: string;
    description?: string;
    siteManagerId?: string;
    startDate: string;
    expectedEndDate: string;
    status: string;
}

interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data: T;
}

const siteService = {
    async getByProject(projectId: string): Promise<SiteApiDto[]> {
        const response = await api.get<ApiResponse<SiteApiDto[]>>(
            `/sites/project/${projectId}`
        );
        return response.data.data;
    },

    async getById(id: string): Promise<SiteApiDto> {
        const response = await api.get<ApiResponse<SiteApiDto>>(
            `/sites/${id}`
        );
        return response.data.data;
    },

    async create(data: CreateSiteRequest): Promise<SiteApiDto> {
        const response = await api.post<ApiResponse<SiteApiDto>>(
            "/sites",
            data
        );
        return response.data.data;
    },

    async update(id: string, data: UpdateSiteRequest): Promise<void> {
        await api.put(`/sites/${id}`, data);
    },

    async delete(id: string): Promise<void> {
        await api.delete(`/sites/${id}`);
    },
};

export default siteService;
