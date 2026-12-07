export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  parentId?: number | null;
  productCount?: number;
  children?: Category[];
}

export interface ProductVariant {
  id: number;
  sku: string;
  color?: string;
  size?: string;
  price: number;
  stockQuantity: number;
  imageUrl?: string;
}

export interface ProductImage {
  id?: number;
  imageUrl: string;
  publicId?: string;
  isThumbnail: boolean;
  displayOrder: number;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description?: string;
  material?: string;
  style?: string;
  basePrice: number;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  isActive?: boolean;
  isFeatured?: boolean;
  soldCount?: number;
  category?: {
    id: number;
    name: string;
    slug: string;
  };
  variants: ProductVariant[];
  images: ProductImage[];
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductFilterOptions {
  styles: string[];
  materials: string[];
  minPrice: number;
  maxPrice: number;
}

export interface MediaUploadResponse {
  url: string;
  publicId: string;
}

export interface CategoryRequestPayload {
  name: string;
  slug?: string;
  parentId?: number | null;
  imageUrl?: string;
  description?: string;
}

export interface ProductVariantRequestPayload {
  id?: number;
  sku: string;
  color?: string;
  size?: string;
  price: number;
  stockQuantity: number;
  imageUrl?: string;
}

export interface ProductImageRequestPayload {
  id?: number;
  imageUrl: string;
  publicId?: string;
  isThumbnail?: boolean;
  displayOrder?: number;
}

export interface ProductRequestPayload {
  categoryId: number;
  name: string;
  slug?: string;
  description?: string;
  material?: string;
  style?: string;
  isActive?: boolean;
  isFeatured?: boolean;
  variants: ProductVariantRequestPayload[];
  images: ProductImageRequestPayload[];
}

export interface LowStockVariantItem {
  variantId: number;
  productId: number;
  productName: string;
  productSlug: string;
  sku: string;
  color?: string;
  size?: string;
  stockQuantity: number;
  price: number;
}

export interface RecentProductItem {
  id: number;
  name: string;
  slug: string;
  basePrice: number;
  isActive: boolean;
  createdAt?: string;
}

export interface AdminDashboardSummary {
  totalProducts: number;
  activeProducts: number;
  draftProducts: number;
  totalCategories: number;
  lowStockThreshold: number;
  lowStockVariantsCount: number;
  todayRevenue: number;
  newOrdersCount: number;
  lowStockVariants: LowStockVariantItem[];
  recentProducts: RecentProductItem[];
}
