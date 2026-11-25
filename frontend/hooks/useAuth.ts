"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/useAuthStore";
import { authService } from "@/services/auth.service";

export function useAuth() {
  const { user, accessToken, isAuthenticated, setAuth, clearAuth } = useAuthStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // If we have token, ensure fresh user data from server
    if (accessToken) {
      authService
        .getMe()
        .then((res) => {
          if (res?.data) {
            setAuth(res.data, accessToken);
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
  }, [accessToken, clearAuth, setAuth]);

  return { user, loading, isAuthenticated, clearAuth };
}
