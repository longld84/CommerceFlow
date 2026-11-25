import { apiClient } from "./apiClient";
import { API_ENDPOINTS } from "@/constants/apiEndpoints";
import { ApiResponse, PageResponse } from "@/types/api.types";
import { Product, Category } from "@/types/product.types";

export interface ProductFilterParams {
  page?: number;
  size?: number;
  categorySlug?: string;
  material?: string;
  style?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: string;
}

export const productService = {
  getProducts: async (params: ProductFilterParams = {}): Promise<ApiResponse<PageResponse<Product>>> => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) query.append(key, String(value));
    });
    return apiClient<ApiResponse<PageResponse<Product>>>(`${API_ENDPOINTS.PRODUCT.BASE}?${query.toString()}`, {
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
};

