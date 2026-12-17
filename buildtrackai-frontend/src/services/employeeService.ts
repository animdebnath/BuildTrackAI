
import api from "../lib/api";

export type EmployeeRole =
    | "Admin"
    | "CEO"
    | "SeniorEngineer"
    | "SiteEngineer";

export interface EmployeeApiDto {
    id: string;
    fullName: string;
    email: string;
    phoneNumber: string | null;
    isActive: boolean;
    createdAt: string;
    roles: EmployeeRole[];
}

export interface CreateEmployeeRequest {
    fullName: string;
    email: string;
    password: string;
    role: EmployeeRole;
}

interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data: T;
}

const employeeService = {
    async getAll(): Promise<EmployeeApiDto[]> {
        const response = await api.get<ApiResponse<EmployeeApiDto[]>>(
            "/employees"
        );

        return response.data.data;
    },

    async create(
        data: CreateEmployeeRequest
    ): Promise<EmployeeApiDto> {
        const response = await api.post<ApiResponse<EmployeeApiDto>>(
            "/employees",
            data
        );

        return response.data.data;
    },

    async updateStatus(
        userId: string,
        isActive: boolean
    ): Promise<void> {
        await api.put(`/employees/${userId}/status`, {
            isActive,
        });
    },

    async updateRole(
        userId: string,
        role: EmployeeRole
    ): Promise<void> {
        await api.put(`/employees/${userId}/role`, {
            role,
        });
    },
};

export default employeeService;
