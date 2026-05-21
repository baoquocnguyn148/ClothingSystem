"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import apiClient, { clearTokens, persistTokens } from "@/lib/axios";
import type { AuthUser } from "@/types/auth";

type LoginInput = { email: string; password: string };

type AuthContextValue = {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (input: LoginInput) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const normalizeAuthPayload = (payload: unknown) => {
  if (!payload || typeof payload !== "object") return null;
  const data = (payload as { data?: unknown }).data ?? payload;
  return data as Record<string, unknown>;
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const checkAuth = useCallback(async () => {
    // Skip API call entirely if no token — user is a guest, no need for 401 round-trip
    const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }
    try {
      const response = await apiClient.get("/auth/me");
      const data = normalizeAuthPayload(response.data);
      if (!data) throw new Error("Invalid user payload.");
      const roles = (data.Roles ?? data.roles ?? []) as string[];
      const normalizedUser: AuthUser = {
        id: String(data.Id ?? data.id ?? ""),
        email: String(data.Email ?? data.email ?? ""),
        fullName: data.FullName ? String(data.FullName) : data.fullName ? String(data.fullName) : undefined,
        roles,
      };
      if (!normalizedUser.id) throw new Error("Missing user id.");
      setUser(normalizedUser);
      localStorage.setItem("userRoles", JSON.stringify(roles));
      localStorage.setItem("userEmail", normalizedUser.email);
      document.cookie = `userRoles=${encodeURIComponent(JSON.stringify(roles))}; path=/; max-age=${60 * 60 * 24 * 7}; samesite=lax`;
    } catch {
      // Token invalid/expired → clear and treat as guest
      setUser(null);
      if (typeof window !== "undefined") {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        localStorage.removeItem("userRoles");
        localStorage.removeItem("userEmail");
        document.cookie = "userRoles=; path=/; max-age=0; samesite=lax";
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback(
    async (input: LoginInput) => {
      const response = await apiClient.post("/auth/login", input);
      const data = normalizeAuthPayload(response.data) as Record<string, unknown> | null;
      if (!data) throw new Error("Login response is invalid.");
      const accessToken = String(data.accessToken ?? "");
      const refreshToken = String(data.refreshToken ?? "");
      if (!accessToken) throw new Error("Không nhận được access token.");
      persistTokens(accessToken, refreshToken);
      await checkAuth();
    },
    [checkAuth]
  );

  const logout = useCallback(async () => {
    try {
      const refreshToken = localStorage.getItem("refreshToken");
      if (refreshToken) await apiClient.post("/auth/revoke", { refreshToken });
    } catch {
      // no-op: local cleanup still required
    } finally {
      clearTokens();
      setUser(null);
    }
  }, []);

  useEffect(() => {
    const isAuthPage = window.location.pathname === "/login" || window.location.pathname === "/register";
    if (!isAuthPage) {
      checkAuth();
    } else {
      setIsLoading(false);
    }
  }, [checkAuth]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isAuthenticated: Boolean(user),
      login,
      logout,
      checkAuth,
    }),
    [checkAuth, isLoading, login, logout, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider.");
  return context;
};
