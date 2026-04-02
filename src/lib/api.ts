import axios from "axios";
import { useAuthStore } from "@/stores/authStore";
const api = axios.create({
  baseURL: "",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    const url: string = err?.config?.url ?? "";
    const isAuthRoute = url.includes("/identity/login") || url.includes("/identity/register");
    if (err?.response?.status === 401 && !isAuthRoute) {
      const s = useAuthStore.getState();
      if (s.isAuthenticated) {
        s.logout();
        window.location.href = "/login";
      }
    }
    return Promise.reject(err);
  }
);

export default api;