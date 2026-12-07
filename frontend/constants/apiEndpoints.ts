export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: "/api/v1/auth/login",
    SIGNUP: "/api/v1/auth/signup",
    REGISTER: "/api/v1/auth/signup",
    SEND_OTP: "/api/v1/auth/send-otp",
    VERIFY_OTP: "/api/v1/auth/verify-otp",
    REFRESH_TOKEN: "/api/v1/auth/refresh-token",
    LOGOUT: "/api/v1/auth/logout",
    GOOGLE_LOGIN: "/api/v1/auth/google",
    ME: "/api/v1/users/me",
  },
  USER: {
    PROFILE: "/api/v1/users/profile",
    ADDRESSES: "/api/v1/users/addresses",
  },
  CATEGORY: {
    BASE: "/api/v1/categories",
  },
  PRODUCT: {
    BASE: "/api/v1/products",
    FILTERS: "/api/v1/products/filters",
  },
  ADMIN: {
    DASHBOARD_SUMMARY: "/api/v1/admin/dashboard/summary",
    CATEGORIES: "/api/v1/admin/categories",
    PRODUCTS: "/api/v1/admin/products",
    MEDIA_UPLOAD: "/api/v1/admin/media/upload",
    MEDIA_DELETE: "/api/v1/admin/media",
  },
  CART: {
    BASE: "/api/v1/carts",
  },
  ORDER: {
    BASE: "/api/v1/orders",
  },
} as const;

