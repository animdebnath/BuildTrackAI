
import api from "../lib/api";

export interface RegisterRequest {
    fullName: string;
    email: string;
    password: string;
    confirmPassword: string;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface ChangePasswordRequest {
    currentPassword: string;
    newPassword: string;
    confirmNewPassword: string;
}

export interface AuthResponse {
    success: boolean;
    message: string;
    token: string;
    expiresAt: string;
    userId: string;
    fullName: string;
    email: string;
    roles: string[];
}

interface ApiMessageResponse {
    success: boolean;
    message: string;
}

const authService = {
    async register(data: RegisterRequest): Promise<AuthResponse> {
        const response = await api.post<AuthResponse>(
            "/Auth/register",
            data
        );
        return response.data;
    },

    async login(data: LoginRequest): Promise<AuthResponse> {
        const response = await api.post<AuthResponse>(
            "/Auth/login",
            data
        );
        return response.data;
    },

    async changePassword(
        data: ChangePasswordRequest
    ): Promise<ApiMessageResponse> {
        const response = await api.post<ApiMessageResponse>(
            "/Auth/change-password",
            data
        );
        return response.data;
    },

    logout(): void {
        localStorage.removeItem("buildtrack_token");
        localStorage.removeItem("buildtrack_user");
    },

    saveAuthData(data: AuthResponse): void {
        localStorage.setItem("buildtrack_token", data.token);

        localStorage.setItem(
            "buildtrack_user",
            JSON.stringify({
                userId: data.userId,
                fullName: data.fullName,
                email: data.email,
                roles: data.roles,
                expiresAt: data.expiresAt,
            })
        );
    },
};

export default authService;
