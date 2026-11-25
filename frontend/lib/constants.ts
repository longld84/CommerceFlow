export const DECOR_STYLES = [
  { label: "Tối giản (Minimalist)", value: "MINIMALIST" },
  { label: "Bắc Âu (Nordic/Scandi)", value: "NORDIC" },
  { label: "Cổ điển (Vintage/Retro)", value: "VINTAGE" },
  { label: "Hiện đại (Modern)", value: "MODERN" },
  { label: "Mộc mạc (Rustic)", value: "RUSTIC" },
] as const;

export const MATERIALS = [
  { label: "Gỗ sồi tự nhiên", value: "WOOD" },
  { label: "Gốm sứ tráng men", value: "CERAMIC" },
  { label: "Kim loại sơn tĩnh điện", value: "METAL" },
  { label: "Thủy tinh thổi thủ công", value: "GLASS" },
  { label: "Vải đay & Cotton", value: "FABRIC" },
] as const;

export const ORDER_STATUS = {
  PENDING: { label: "Chờ thanh toán", color: "amber" },
  PAID: { label: "Đã thanh toán", color: "blue" },
  PROCESSING: { label: "Đang đóng gói", color: "indigo" },
  SHIPPING: { label: "Đang vận chuyển", color: "purple" },
  DELIVERED: { label: "Đã giao hàng", color: "emerald" },
  CANCELLED: { label: "Đã hủy", color: "rose" },
} as const;

