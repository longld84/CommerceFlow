import { apiClient } from "./apiClient";
import { API_ENDPOINTS } from "@/constants/apiEndpoints";
import { ApiResponse } from "@/types/api.types";
import { Order } from "@/types/order.types";

export interface CreateOrderRequest {
  addressId: number;
  paymentMethod: "COD" | "PAYOS";
  couponCode?: string;
  notes?: string;
}

export const orderService = {
  createOrder: async (data: CreateOrderRequest): Promise<ApiResponse<Order>> => {
    return apiClient<ApiResponse<Order>>(API_ENDPOINTS.ORDER.BASE, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  getMyOrders: async (): Promise<ApiResponse<Order[]>> => {
    return apiClient<ApiResponse<Order[]>>(`${API_ENDPOINTS.ORDER.BASE}/my-orders`, {
      method: "GET",
    });
  },

  cancelOrder: async (orderId: number, reason: string): Promise<ApiResponse<void>> => {
    return apiClient<ApiResponse<void>>(`${API_ENDPOINTS.ORDER.BASE}/${orderId}/cancel`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    });
  },

  createPayOSLink: async (orderId: number): Promise<ApiResponse<{ checkoutUrl: string }>> => {
    return apiClient<ApiResponse<{ checkoutUrl: string }>>(`/api/v1/payments/payos/create-link/${orderId}`, {
      method: "POST",
    });
  },
};

