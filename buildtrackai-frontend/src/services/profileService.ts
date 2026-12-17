import api from "../lib/api";

export interface ProfileData {
    userId: string;
    fullName: string;
    email: string;
    phoneNumber: string | null;
    position: string | null;
    location: string | null;
    profileImageUrl: string | null;
}

export interface UpdateProfileRequest {
    fullName: string;
    phoneNumber: string | null;
    position: string | null;
    location: string | null;
    profileImageUrl: string | null;
}

interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

const profileService = {
    async getProfile(): Promise<ProfileData> {
        const response = await api.get<ApiResponse<ProfileData>>("/profile");
        return response.data.data;
    },

    async updateProfile(data: UpdateProfileRequest): Promise<ProfileData> {
        const response = await api.put<ApiResponse<ProfileData>>(
            "/profile",
            data
        );

        return response.data.data;
    },
};

export default profileService;