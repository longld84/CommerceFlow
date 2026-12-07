import { apiClient } from "./apiClient";
import { API_ENDPOINTS } from "@/constants/apiEndpoints";
import { ApiResponse, PageResponse } from "@/types/api.types";
import { Product, Category, ProductFilterOptions } from "@/types/product.types";

export interface ProductFilterParams {
  page?: number;
  size?: number;
  keyword?: string;
  categorySlug?: string;
  material?: string;
  style?: string;
  minPrice?: number;
  maxPrice?: number;
  isFeatured?: boolean;
  sortBy?: "newest" | "bestseller" | "price_asc" | "price_desc";
}

export const productService = {
  getProducts: async (
    params: ProductFilterParams = {}
  ): Promise<ApiResponse<PageResponse<Product>>> => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        query.append(key, String(value));
      }
    });
    const qs = query.toString();
    const url = qs ? `${API_ENDPOINTS.PRODUCT.BASE}?${qs}` : API_ENDPOINTS.PRODUCT.BASE;
    return apiClient<ApiResponse<PageResponse<Product>>>(url, {
      method: "GET",
      requiresAuth: false,
    });
  },

  getFilterOptions: async (): Promise<ApiResponse<ProductFilterOptions>> => {
    return apiClient<ApiResponse<ProductFilterOptions>>(API_ENDPOINTS.PRODUCT.FILTERS, {
      method: "GET",
      requiresAuth: false,
    });
  },

  getProductBySlug: async (slug: string): Promise<ApiResponse<Product>> => {
    return apiClient<ApiResponse<Product>>(`${API_ENDPOINTS.PRODUCT.BASE}/${slug}`, {
      method: "GET",
      requiresAuth: false,
    });
  },

  getCategories: async (): Promise<ApiResponse<Category[]>> => {
    return apiClient<ApiResponse<Category[]>>(API_ENDPOINTS.CATEGORY.BASE, {
      method: "GET",
      requiresAuth: false,
    });
  },

  getCategoryBySlug: async (slug: string): Promise<ApiResponse<Category>> => {
    return apiClient<ApiResponse<Category>>(`${API_ENDPOINTS.CATEGORY.BASE}/${slug}`, {
      method: "GET",
      requiresAuth: false,
    });
  },
};
