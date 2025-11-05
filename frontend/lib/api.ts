import authService from "@/services/auth.service";
import axios from "axios";

export const PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const api = axios.create({
  baseURL: PUBLIC_API_URL + "/api",
});

api.interceptors.request.use((config) => {
  const token = authService.getToken();
  const activeOrg = localStorage.getItem("active_org");
  if (token) {
    config.headers["Authorization"] = `Bearer ${token}`;
    if (activeOrg) {
      try {
        const parsed = JSON.parse(activeOrg);
        // Ensure header value is always a string
        config.headers["x-organization-id"] = String(parsed);
      } catch (e) {
        // If parsing fails, just use the raw value as string
        config.headers["x-organization-id"] = String(activeOrg);
      }
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error?.response?.status === 401 && !originalRequest._retry) {
      console.log("---- refreshing the token -----");
      originalRequest._retry = true;
      const data = await authService.refresh_token();

      const access_token = data?.access_token;
      api.defaults.headers["Authorization"] = "Bearer " + access_token;
      originalRequest.headers["Authorization"] = "Bearer " + access_token;
      return api(originalRequest);
    }
    return Promise.reject(error);
  }
);

export { api };
