import { apiClient } from "./apiClient";
import { API_ENDPOINTS } from "@/constants/apiEndpoints";
import { ApiResponse, PageResponse } from "@/types/api.types";
import {
  AdminDashboardSummary,
  Category,
  CategoryRequestPayload,
  MediaUploadResponse,
  Product,
  ProductRequestPayload,
} from "@/types/product.types";

export interface AdminProductQueryParams {
  page?: number;
  size?: number;
  keyword?: string;
  categoryId?: number;
  isActive?: boolean;
}

export const adminCatalogService = {
  getDashboardSummary: async (): Promise<ApiResponse<AdminDashboardSummary>> => {
    return apiClient<ApiResponse<AdminDashboardSummary>>(API_ENDPOINTS.ADMIN.DASHBOARD_SUMMARY, {
      method: "GET",
    });
  },

  uploadMedia: async (file: File, folder?: string): Promise<ApiResponse<MediaUploadResponse>> => {
    const formData = new FormData();
    formData.append("file", file);
    const query = folder ? `?folder=${encodeURIComponent(folder)}` : "";
    return apiClient<ApiResponse<MediaUploadResponse>>(
      `${API_ENDPOINTS.ADMIN.MEDIA_UPLOAD}${query}`,
      {
        method: "POST",
        body: formData,
      }
    );
  },

  deleteMedia: async (publicId: string): Promise<ApiResponse<void>> => {
    return apiClient<ApiResponse<void>>(
      `${API_ENDPOINTS.ADMIN.MEDIA_DELETE}?publicId=${encodeURIComponent(publicId)}`,
      { method: "DELETE" }
    );
  },

  getCategories: async (): Promise<ApiResponse<Category[]>> => {
    return apiClient<ApiResponse<Category[]>>(API_ENDPOINTS.ADMIN.CATEGORIES, {
      method: "GET",
    });
  },

  createCategory: async (payload: CategoryRequestPayload): Promise<ApiResponse<Category>> => {
    return apiClient<ApiResponse<Category>>(API_ENDPOINTS.ADMIN.CATEGORIES, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  updateCategory: async (
    id: number,
    payload: CategoryRequestPayload
  ): Promise<ApiResponse<Category>> => {
    return apiClient<ApiResponse<Category>>(`${API_ENDPOINTS.ADMIN.CATEGORIES}/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  deleteCategory: async (id: number): Promise<ApiResponse<void>> => {
    return apiClient<ApiResponse<void>>(`${API_ENDPOINTS.ADMIN.CATEGORIES}/${id}`, {
      method: "DELETE",
    });
  },

  getProducts: async (
    params: AdminProductQueryParams = {}
  ): Promise<ApiResponse<PageResponse<Product>>> => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        query.append(key, String(value));
      }
    });
    const qs = query.toString();
    const url = qs ? `${API_ENDPOINTS.ADMIN.PRODUCTS}?${qs}` : API_ENDPOINTS.ADMIN.PRODUCTS;
    return apiClient<ApiResponse<PageResponse<Product>>>(url, { method: "GET" });
  },

  getProductById: async (id: number): Promise<ApiResponse<Product>> => {
    return apiClient<ApiResponse<Product>>(`${API_ENDPOINTS.ADMIN.PRODUCTS}/${id}`, {
      method: "GET",
    });
  },

  createProduct: async (payload: ProductRequestPayload): Promise<ApiResponse<Product>> => {
    return apiClient<ApiResponse<Product>>(API_ENDPOINTS.ADMIN.PRODUCTS, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  updateProduct: async (
    id: number,
    payload: ProductRequestPayload
  ): Promise<ApiResponse<Product>> => {
    return apiClient<ApiResponse<Product>>(`${API_ENDPOINTS.ADMIN.PRODUCTS}/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  updateProductStatus: async (id: number, isActive: boolean): Promise<ApiResponse<Product>> => {
    return apiClient<ApiResponse<Product>>(
      `${API_ENDPOINTS.ADMIN.PRODUCTS}/${id}/status?isActive=${isActive}`,
      { method: "PATCH" }
    );
  },

  deleteProduct: async (id: number): Promise<ApiResponse<void>> => {
    return apiClient<ApiResponse<void>>(`${API_ENDPOINTS.ADMIN.PRODUCTS}/${id}`, {
      method: "DELETE",
    });
  },
};

