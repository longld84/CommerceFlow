export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  parentId?: number;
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
  id: number;
  imageUrl: string;
  isPrimary: boolean;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description?: string;
  material?: string;
  style?: string;
  basePrice: number;
  category: Category;
  variants: ProductVariant[];
  images: ProductImage[];
  createdAt?: string;
}

