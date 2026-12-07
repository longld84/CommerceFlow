"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { productService } from "@/services/product.service";
import { Product, ProductVariant } from "@/types/product.types";
import { formatCurrency } from "@/lib/utils";
import { ProductGallery } from "@/components/features/product/ProductGallery";
import { VariantSelector } from "@/components/features/product/VariantSelector";

function ProductDetailContent() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;

  const [product, setProduct] = useState<Product | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let active = true;

    const loadProduct = async () => {
      try {
        const res = await productService.getProductBySlug(slug);
        if (!active) return;
        const data = res.data;
        setProduct(data);
        setNotFound(false);
        const defaultVariant =
          data.variants?.find((v) => v.stockQuantity > 0) || data.variants?.[0] || null;
        setSelectedVariant(defaultVariant);
      } catch {
        if (active) setNotFound(true);
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadProduct();

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="aspect-square animate-pulse rounded-2xl bg-zinc-100" />
          <div className="space-y-4">
            <div className="h-8 w-2/3 animate-pulse rounded bg-zinc-100" />
            <div className="h-6 w-1/3 animate-pulse rounded bg-zinc-100" />
            <div className="h-24 w-full animate-pulse rounded bg-zinc-100" />
          </div>
        </div>
      </div>
    );
  }

  if (notFound || !product) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-zinc-900">Không tìm thấy sản phẩm</h1>
        <p className="mt-2 text-sm text-zinc-500">
          Sản phẩm không tồn tại hoặc đã ngừng kinh doanh.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-block rounded-full bg-zinc-900 px-6 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800"
        >
          Quay lại cửa hàng
        </Link>
      </div>
    );
  }

  const displayPrice = selectedVariant?.price ?? product.basePrice;
  const stockQuantity = selectedVariant?.stockQuantity ?? 0;
  const isOutOfStock = !selectedVariant || stockQuantity <= 0;

  return (
    <div className="container mx-auto px-4 py-8 sm:px-6">
      <nav className="mb-6 flex items-center gap-2 text-xs text-zinc-500">
        <Link href="/" className="hover:text-zinc-900">
          Trang chủ
        </Link>
        <span>/</span>
        <Link href="/products" className="hover:text-zinc-900">
          Cửa hàng
        </Link>
        {product.category && (
          <>
            <span>/</span>
            <Link
              href={`/products?categorySlug=${product.category.slug}`}
              className="hover:text-zinc-900"
            >
              {product.category.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-zinc-900 font-medium">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
        <ProductGallery
          images={product.images || []}
          productName={product.name}
          activeVariantImageUrl={selectedVariant?.imageUrl}
          slug={product.slug}
        />

        <div className="space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-zinc-500">
              {product.style && (
                <span className="rounded-full bg-zinc-100 px-3 py-1 text-zinc-800">
                  Phong cách: {product.style}
                </span>
              )}
              {product.material && (
                <span className="rounded-full bg-zinc-100 px-3 py-1 text-zinc-800">
                  Chất liệu: {product.material}
                </span>
              )}
            </div>

            <h1 className="mt-3 text-3xl font-bold tracking-tight text-zinc-900">
              {product.name}
            </h1>

            <div className="mt-3 flex items-center gap-3">
              <p className="text-2xl font-bold text-zinc-900">
                {formatCurrency(displayPrice)}
              </p>
              {isOutOfStock ? (
                <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
                  Hết hàng
                </span>
              ) : (
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                  Còn {stockQuantity} sản phẩm
                </span>
              )}
            </div>

            {selectedVariant?.sku && (
              <p className="mt-1 text-xs text-zinc-400">SKU: {selectedVariant.sku}</p>
            )}
          </div>

          <div className="border-t border-zinc-200 pt-5">
            <VariantSelector
              variants={product.variants || []}
              selectedVariant={selectedVariant}
              onSelect={(v) => {
                setSelectedVariant(v);
                setQuantity(1);
              }}
            />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <div className="flex items-center rounded-full border border-zinc-300">
              <button
                type="button"
                disabled={isOutOfStock || quantity <= 1}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-3.5 py-2 text-sm font-semibold text-zinc-700 disabled:opacity-40"
              >
                −
              </button>
              <span className="min-w-8 text-center text-sm font-semibold text-zinc-900">
                {quantity}
              </span>
              <button
                type="button"
                disabled={isOutOfStock || quantity >= stockQuantity}
                onClick={() => setQuantity((q) => Math.min(stockQuantity, q + 1))}
                className="px-3.5 py-2 text-sm font-semibold text-zinc-700 disabled:opacity-40"
              >
                +
              </button>
            </div>

            <button
              type="button"
              disabled={isOutOfStock}
              className="flex-1 rounded-full bg-zinc-900 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-300"
            >
              {isOutOfStock ? "Tạm hết hàng" : "Thêm vào giỏ hàng"}
            </button>
          </div>

          {product.description && (
            <div className="border-t border-zinc-200 pt-5">
              <h2 className="text-sm font-bold text-zinc-900">Mô tả sản phẩm</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-zinc-600">
                {product.description}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProductDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto px-4 py-12 text-center text-sm text-zinc-500">
          Đang tải chi tiết sản phẩm...
        </div>
      }
    >
      <ProductDetailContent />
    </Suspense>
  );
}
