import { create } from "zustand";
import { persist } from "zustand/middleware";
import { User } from "@/types/auth.types";

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, accessToken: string, refreshToken?: string) => void;
  clearAuth: () => void;
}

const setCookies = (token: string, role: string) => {
  if (typeof document !== "undefined") {
    const isProduction = process.env.NODE_ENV === "production";
    const secureFlag = isProduction ? "; Secure" : "";
    document.cookie = `access_token=${token}; path=/; max-age=86400; SameSite=Lax${secureFlag}`;
    document.cookie = `user_role=${role}; path=/; max-age=86400; SameSite=Lax${secureFlag}`;
  }
};

const clearCookies = () => {
  if (typeof document !== "undefined") {
    document.cookie = "access_token=; path=/; max-age=0; SameSite=Lax";
    document.cookie = "user_role=; path=/; max-age=0; SameSite=Lax";
  }
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      setAuth: (user: User, accessToken: string, refreshToken?: string) => {
        set((state) => {
          const resolvedRefreshToken = refreshToken ?? state.refreshToken ?? null;
          if (typeof window !== "undefined") {
            localStorage.setItem("access_token", accessToken);
            if (resolvedRefreshToken) {
              localStorage.setItem("refresh_token", resolvedRefreshToken);
            }
          }
          setCookies(accessToken, user.role);
          return {
            user,
            accessToken,
            refreshToken: resolvedRefreshToken,
            isAuthenticated: true,
          };
        });
      },
      clearAuth: () => {
        if (typeof window !== "undefined") {
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
        }
        clearCookies();
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
        });
      },
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
