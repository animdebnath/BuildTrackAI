
import api from "../lib/api";

export interface MaterialApiDto {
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
    supplierName?: string | null;
    status: string;
    createdById: string;
    createdByName: string;
    createdAt: string;
    updatedAt?: string | null;
}

export interface CreateMaterialRequest {
    projectId: string;
    materialName: string;
    category: string;
    unit: string;
    availableQuantity: number;
    minimumStockLevel: number;
    unitPrice: number;
    supplierName?: string;
}

export interface UpdateMaterialRequest {
    materialName: string;
    category: string;
    unit: string;
    availableQuantity: number;
    minimumStockLevel: number;
    unitPrice: number;
    supplierName?: string;
}

interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data: T;
}

const materialService = {
    async getByProjectId(projectId: string): Promise<MaterialApiDto[]> {
        const response = await api.get<ApiResponse<MaterialApiDto[]>>(
            `/materials/project/${projectId}`
        );

        return response.data.data;
    },

    async getById(id: string): Promise<MaterialApiDto> {
        const response = await api.get<ApiResponse<MaterialApiDto>>(
            `/materials/${id}`
        );

        return response.data.data;
    },

    async create(data: CreateMaterialRequest): Promise<MaterialApiDto> {
        const response = await api.post<ApiResponse<MaterialApiDto>>(
            "/materials",
            data
        );

        return response.data.data;
    },

    async update(
        id: string,
        data: UpdateMaterialRequest
    ): Promise<void> {
        await api.put(`/materials/${id}`, data);
    },

    async delete(id: string): Promise<void> {
        await api.delete(`/materials/${id}`);
    }
};

export default materialService;
