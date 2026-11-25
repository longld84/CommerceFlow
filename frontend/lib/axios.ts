// Axios instance mẫu có cấu hình interceptor tự gắn JWT & refresh token khi hết hạn
const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export const apiConfig = {
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
};

// Khi cài đặt thư viện axios ('npm install axios'), bạn có thể kích hoạt file này:
/*
import axios from "axios";

export const axiosClient = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

axiosClient.interceptors.request.use((config) => {
  const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
*/

