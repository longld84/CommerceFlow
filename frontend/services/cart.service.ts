import { apiClient } from "./apiClient";
import { API_ENDPOINTS } from "@/constants/apiEndpoints";
import { ApiResponse } from "@/types/api.types";

export interface AddToCartRequest {
  variantId: number;
  quantity: number;
}

export const cartService = {
  getCart: async (): Promise<ApiResponse<any>> => {
    return apiClient<ApiResponse<any>>(API_ENDPOINTS.CART.BASE, {
      method: "GET",
    });
  },

  addToCart: async (data: AddToCartRequest): Promise<ApiResponse<any>> => {
    return apiClient<ApiResponse<any>>(`${API_ENDPOINTS.CART.BASE}/items`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  updateQuantity: async (itemId: number, quantity: number): Promise<ApiResponse<any>> => {
    return apiClient<ApiResponse<any>>(`${API_ENDPOINTS.CART.BASE}/items/${itemId}`, {
      method: "PUT",
      body: JSON.stringify({ quantity }),
    });
  },

  removeCartItem: async (itemId: number): Promise<ApiResponse<void>> => {
    return apiClient<ApiResponse<void>>(`${API_ENDPOINTS.CART.BASE}/items/${itemId}`, {
      method: "DELETE",
    });
  },
};

