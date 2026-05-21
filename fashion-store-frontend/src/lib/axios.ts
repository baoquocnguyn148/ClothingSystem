import axios from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api";

const getStoredToken = () => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("accessToken");
};

const persistTokens = (accessToken?: string, refreshToken?: string) => {
  if (typeof window === "undefined") return;
  if (accessToken) {
    localStorage.setItem("accessToken", accessToken);
    document.cookie = `accessToken=${encodeURIComponent(accessToken)}; path=/; max-age=${60 * 60 * 24 * 7}; samesite=lax`;
  }
  if (refreshToken) {
    localStorage.setItem("refreshToken", refreshToken);
  }
};

const clearTokens = () => {
  if (typeof window === "undefined") return;
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("userEmail");
  localStorage.removeItem("userRoles");
  document.cookie = "accessToken=; path=/; max-age=0; samesite=lax";
  document.cookie = "userRoles=; path=/; max-age=0; samesite=lax";
};

const getApiErrorMessage = (error: unknown, fallback: string) => {
  const maybeError = error as { response?: { data?: { message?: string; detail?: string } }; message?: string };
  return maybeError.response?.data?.message || maybeError.response?.data?.detail || maybeError.message || fallback;
};

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

apiClient.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (!originalRequest) return Promise.reject(error);

    // If /auth/me returns 401, it means user is not authenticated — don't loop
    const isAuthMeRequest = originalRequest.url?.includes("/auth/me");
    if (isAuthMeRequest) return Promise.reject(error);

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = typeof window !== "undefined" ? localStorage.getItem("refreshToken") : null;
        if (!refreshToken) throw new Error("Missing refresh token.");

        const res = await axios.post(
          `${API_BASE_URL}/auth/refresh`,
          { refreshToken },
          { withCredentials: true }
        );

        const payload = res.data?.data ?? res.data;
        const nextAccessToken = payload?.accessToken;
        const nextRefreshToken = payload?.refreshToken;
        if (!nextAccessToken) throw new Error("Invalid refresh response.");

        persistTokens(nextAccessToken, nextRefreshToken);
        originalRequest.headers.Authorization = `Bearer ${nextAccessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        clearTokens();
        if (typeof window !== "undefined" && window.location.pathname !== "/login") {
          window.location.href = "/login";
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
export { clearTokens, getApiErrorMessage, persistTokens };
