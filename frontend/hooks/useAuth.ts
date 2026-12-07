"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/useAuthStore";
import { authService } from "@/services/auth.service";

export function useAuth() {
  const { user, accessToken, refreshToken, isAuthenticated, setAuth, clearAuth } = useAuthStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // If we have token, ensure fresh user data from server
    if (accessToken) {
      authService
        .getMe()
        .then((res) => {
          if (res?.data) {
            const latestToken = useAuthStore.getState().accessToken || accessToken;
            setAuth(res.data, latestToken, refreshToken ?? undefined);
          }
        })
        .catch(() => {
          clearAuth();
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, [accessToken, refreshToken, clearAuth, setAuth]);

  return { user, loading, isAuthenticated, clearAuth };
}
