export type OrderStatus = "PENDING" | "PAID" | "PROCESSING" | "SHIPPING" | "DELIVERED" | "CANCELLED";
export type PaymentMethod = "COD" | "PAYOS";
export type PaymentStatus = "PENDING" | "PAID" | "FAILED";

export interface OrderItem {
  id: number;
  productVariantId: number;
  productName: string;
  variantName: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface PaymentTransaction {
  id: number;
  payosOrderCode: number;
  amount: number;
  status: PaymentStatus;
  checkoutUrl?: string;
  qrCode?: string;
}

export interface Order {
  id: number;
  orderCode: string;
  totalAmount: number;
  discountAmount: number;
  finalAmount: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  items: OrderItem[];
  paymentTransaction?: PaymentTransaction;
  createdAt: string;
}

