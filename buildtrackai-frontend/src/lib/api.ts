
import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:5238/api",
    headers: {
        "Content-Type": "application/json",
    },
});

// Attach JWT token to authenticated requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem("buildtrack_token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

export default api;
