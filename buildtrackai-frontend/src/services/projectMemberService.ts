
import api from "../lib/api";

export interface ProjectMemberApiDto {
    id: string;
    projectId: string;
    userId: string;
    fullName: string;
    email: string;
    role: string;
    canView: boolean;
    canEdit: boolean;
    canDelete: boolean;
    joinedAt: string;
}

export interface AddProjectMemberRequest {
    projectId: string;
    email: string;
    role: string;
    canView: boolean;
    canEdit: boolean;
    canDelete: boolean;
}

export interface UpdateMemberPermissionsRequest {
    canView: boolean;
    canEdit: boolean;
    canDelete: boolean;
}

interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data: T;
}

const projectMemberService = {
    async getByProject(
        projectId: string
    ): Promise<ProjectMemberApiDto[]> {
        const response = await api.get<
            ApiResponse<ProjectMemberApiDto[]>
        >(`/project-members/${projectId}`);

        return response.data.data;
    },

    async addMember(
        data: AddProjectMemberRequest
    ): Promise<ProjectMemberApiDto> {
        const response = await api.post<
            ApiResponse<ProjectMemberApiDto>
        >("/project-members", data);

        return response.data.data;
    },

    async updatePermissions(
        memberId: string,
        data: UpdateMemberPermissionsRequest
    ): Promise<void> {
        await api.put(
            `/project-members/${memberId}/permissions`,
            data
        );
    },

    async removeMember(memberId: string): Promise<void> {
        await api.delete(`/project-members/${memberId}`);
    }
};

export default projectMemberService;
