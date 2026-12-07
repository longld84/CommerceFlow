import { API_ENDPOINTS } from "@/constants/apiEndpoints";
import { useAuthStore } from "@/store/useAuthStore";
import { ApiResponse } from "@/types/api.types";
import { AuthResponse } from "@/types/auth.types";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

interface RequestOptions extends RequestInit {
  requiresAuth?: boolean;
  _isRetry?: boolean;
}

let refreshTokenPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (typeof window === "undefined") return null;

  const refreshToken =
    useAuthStore.getState().refreshToken || localStorage.getItem("refresh_token");

  if (!refreshToken) {
    return null;
  }

  try {
    const response = await fetch(`${BASE_URL}${API_ENDPOINTS.AUTH.REFRESH_TOKEN}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refreshToken }),
    });

    if (!response.ok) {
      return null;
    }

    const result = (await response.json()) as ApiResponse<AuthResponse>;
    if (result?.data?.accessToken && result?.data?.user) {
      useAuthStore
        .getState()
        .setAuth(
          result.data.user,
          result.data.accessToken,
          result.data.refreshToken || refreshToken
        );
      return result.data.accessToken;
    }

    return null;
  } catch {
    return null;
  }
}

async function getRefreshedToken(): Promise<string | null> {
  if (!refreshTokenPromise) {
    refreshTokenPromise = refreshAccessToken().finally(() => {
      refreshTokenPromise = null;
    });
  }
  return refreshTokenPromise;
}

export async function apiClient<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { requiresAuth = true, _isRetry = false, headers = {}, ...rest } = options;

  const isFormData = typeof FormData !== "undefined" && rest.body instanceof FormData;
  const defaultHeaders: Record<string, string> = isFormData
    ? {}
    : { "Content-Type": "application/json" };

  // Attach token if running in browser and auth is required
  if (requiresAuth && typeof window !== "undefined") {
    const token =
      useAuthStore.getState().accessToken || localStorage.getItem("access_token");
    if (token) {
      defaultHeaders["Authorization"] = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    headers: {
      ...defaultHeaders,
      ...headers,
    },
    ...rest,
  });

  // Handle 401 Unauthorized / Token Expiry -> Auto Refresh Token & Retry once
  const isRefreshEndpoint = endpoint === API_ENDPOINTS.AUTH.REFRESH_TOKEN;
  if (
    response.status === 401 &&
    requiresAuth &&
    !_isRetry &&
    !isRefreshEndpoint &&
    typeof window !== "undefined"
  ) {
    const newAccessToken = await getRefreshedToken();
    if (newAccessToken) {
      return apiClient<T>(endpoint, {
        ...options,
        _isRetry: true,
      });
    }

    // Refresh token không hợp lệ hoặc đã hết hạn -> Đăng xuất
    useAuthStore.getState().clearAuth();
    console.warn("Session expired. Please re-login.");
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => null);
    let message =
      errorData?.message || `API Error: ${response.status} ${response.statusText}`;

    if (
      errorData?.data &&
      typeof errorData.data === "object" &&
      !Array.isArray(errorData.data)
    ) {
      const details = Object.entries(errorData.data as Record<string, unknown>)
        .filter(([, val]) => typeof val === "string" && val.trim().length > 0)
        .map(([field, val]) => `${field}: ${String(val).trim()}`);

      if (details.length > 0) {
        message = `${message} (${details.join("; ")})`;
      }
    }

    throw new Error(message);
  }

  return response.json() as Promise<T>;
}
