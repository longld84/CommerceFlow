import { apiClient } from "./apiClient";
import { API_ENDPOINTS } from "@/constants/apiEndpoints";
import { ApiResponse } from "@/types/api.types";
import { AuthResponse, LoginRequest, RegisterRequest } from "@/types/auth.types";
import { User } from "@/types/auth.types";

export interface SendOtpRequest {
  email: string;
}

export interface VerifyOtpRequest {
  email: string;
  otp: string;
}

export interface VerifyOtpResponse {
  otpToken: string;
  message: string;
}

export interface GoogleLoginRequest {
  idToken: string;
}

export const authService = {
  sendOtp: async (data: SendOtpRequest): Promise<ApiResponse<void>> => {
    return apiClient<ApiResponse<void>>(API_ENDPOINTS.AUTH.SEND_OTP, {
      method: "POST",
      body: JSON.stringify(data),
      requiresAuth: false,
    });
  },

  verifyOtp: async (data: VerifyOtpRequest): Promise<ApiResponse<VerifyOtpResponse>> => {
    return apiClient<ApiResponse<VerifyOtpResponse>>(API_ENDPOINTS.AUTH.VERIFY_OTP, {
      method: "POST",
      body: JSON.stringify(data),
      requiresAuth: false,
    });
  },

  register: async (data: RegisterRequest): Promise<ApiResponse<User>> => {
    return apiClient<ApiResponse<User>>(API_ENDPOINTS.AUTH.REGISTER, {
      method: "POST",
      body: JSON.stringify(data),
      requiresAuth: false,
    });
  },

  login: async (credentials: LoginRequest): Promise<ApiResponse<AuthResponse>> => {
    return apiClient<ApiResponse<AuthResponse>>(API_ENDPOINTS.AUTH.LOGIN, {
      method: "POST",
      body: JSON.stringify(credentials),
      requiresAuth: false,
    });
  },

  googleLogin: async (data: GoogleLoginRequest): Promise<ApiResponse<AuthResponse>> => {
    return apiClient<ApiResponse<AuthResponse>>(API_ENDPOINTS.AUTH.GOOGLE_LOGIN, {
      method: "POST",
      body: JSON.stringify(data),
      requiresAuth: false,
    });
  },

  refreshToken: async (refreshToken: string): Promise<ApiResponse<AuthResponse>> => {
    return apiClient<ApiResponse<AuthResponse>>(API_ENDPOINTS.AUTH.REFRESH_TOKEN, {
      method: "POST",
      body: JSON.stringify({ refreshToken }),
      requiresAuth: false,
    });
  },

  logout: async (refreshToken?: string): Promise<ApiResponse<void>> => {
    return apiClient<ApiResponse<void>>(API_ENDPOINTS.AUTH.LOGOUT, {
      method: "POST",
      body: JSON.stringify({ refreshToken }),
    });
  },

  getMe: async (): Promise<ApiResponse<User>> => {
    return apiClient<ApiResponse<User>>(API_ENDPOINTS.AUTH.ME, {
      method: "GET",
    });
  },
};

