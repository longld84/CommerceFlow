"use client";

import { useState, ViewTransition } from "react";
import Link from "next/link";
import { ShoppingBag, Check } from "lucide-react";
import { Product } from "@/types/product.types";
import { formatCurrency } from "@/lib/utils";
import { useCartStore } from "@/store/useCartStore";
import { cartService } from "@/services/cart.service";
import { useAuthStore } from "@/store/useAuthStore";

interface ProductCardProps {
  product: Product;
  enableViewTransition?: boolean;
}

const COLOR_MAP: Record<string, string> = {
  cream: "#FAF8F5",
  kem: "#FAF8F5",
  sand: "#E6D8C5",
  cát: "#E6D8C5",
  beige: "#DFD7CC",
  oak: "#C9AD88",
  sồi: "#C9AD88",
  walnut: "#5C4332",
  "óc chó": "#5C4332",
  terracotta: "#C86D51",
  "cam đất": "#C86D51",
  moss: "#4A5D4E",
  rêu: "#4A5D4E",
  brass: "#B38B59",
  đồng: "#B38B59",
  black: "#1E1C1A",
  đen: "#1E1C1A",
  white: "#FFFFFF",
  trắng: "#FFFFFF",
  grey: "#8C8881",
  xám: "#8C8881",
};

function resolveSwatchColor(colorName: string): string {
  const key = colorName.trim().toLowerCase();
  return COLOR_MAP[key] || "#D8CFC3";
}

export function ProductCard({
  product,
  enableViewTransition = true,
}: ProductCardProps) {
  const { addItem, setOpen } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  const [added, setAdded] = useState(false);

  const thumbnail =
    product.images?.find((img) => img.isThumbnail)?.imageUrl ||
    product.images?.[0]?.imageUrl;
  const secondaryImage = product.images?.find(
    (img) => img.imageUrl && img.imageUrl !== thumbnail
  )?.imageUrl;

  const minPrice = product.minPrice ?? product.basePrice;
  const maxPrice = product.maxPrice ?? product.basePrice;
  const hasRange = maxPrice > minPrice;
  const isOutOfStock = product.inStock === false;

  const defaultVariant =
    product.variants?.find((v) => v.stockQuantity > 0) || product.variants?.[0];

  const uniqueColors = Array.from(
    new Set(
      (product.variants || [])
        .map((v) => v.color?.trim())
        .filter((c): c is string => Boolean(c))
    )
  ).slice(0, 4);

  const handleQuickAdd = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;

    const variantId = defaultVariant?.id ?? product.id;
    const variantParts = [defaultVariant?.color, defaultVariant?.size].filter(
      Boolean
    );
    const variantName = variantParts.join(" · ") || "Tiêu chuẩn";
    const price = defaultVariant?.price ?? minPrice;

    addItem({
      id: product.id,
      variantId,
      productName: product.name,
      variantName,
      price,
      quantity: 1,
      imageUrl: defaultVariant?.imageUrl || thumbnail,
    });

    if (isAuthenticated && defaultVariant?.id) {
      try {
        await cartService.addToCart({
          variantId: defaultVariant.id,
          quantity: 1,
        });
      } catch {
        // Keep local cart responsive even if API call fails
      }
    }

    setAdded(true);
    setOpen(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const imageContent = (
    <div className="relative h-full w-full">
      {thumbnail ? (
        <>
          <img
            src={thumbnail}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          {secondaryImage && (
            <img
              src={secondaryImage}
              alt=""
              aria-hidden="true"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-700 ease-out group-hover:opacity-100"
            />
          )}
        </>
      ) : (
        <div className="flex h-full w-full items-center justify-center font-serif text-sm italic text-[#6E665E]">
          Chưa có ảnh
        </div>
      )}
    </div>
  );

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-[#E6DFD5] bg-[#F2ECE4]/75 transition-[border-color,background-color,box-shadow] duration-500 hover:border-[#C86D51]/50 hover:bg-[#F2ECE4] hover:shadow-[0_20px_45px_-20px_rgba(30,28,26,0.14)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C86D51] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF8F5]"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#E8E0D5]">
        {enableViewTransition ? (
          <ViewTransition
            name={`product-image-${product.slug}`}
            share="morph"
            default="none"
          >
            {imageContent}
          </ViewTransition>
        ) : (
          imageContent
        )}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1E1C1A]/25 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {isOutOfStock && (
            <span className="rounded-full bg-[#1E1C1A]/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#FAF8F5] backdrop-blur-sm">
              Hết hàng
            </span>
          )}
          {!isOutOfStock && product.isFeatured && (
            <span className="rounded-full bg-[#C86D51] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-white shadow-sm">
              Nổi bật
            </span>
          )}
        </div>

        {/* Desktop Quick Add (hover slide-up) */}
        {!isOutOfStock && (
          <div className="hidden md:block absolute inset-x-3 bottom-3 translate-y-4 opacity-0 transition-[opacity,transform] duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100">
            <button
              type="button"
              onClick={handleQuickAdd}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#C86D51] px-4 py-2.5 text-xs font-semibold tracking-wide text-white shadow-lg transition-colors hover:bg-[#B35B40] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {added ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Đã thêm vào giỏ
                </>
              ) : (
                <>
                  <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                  Thêm nhanh vào giỏ
                </>
              )}
            </button>
          </div>
        )}

        {/* Mobile/Touch Quick Add (always accessible 44x44px hit target) */}
        {!isOutOfStock && (
          <button
            type="button"
            onClick={handleQuickAdd}
            aria-label={`Thêm nhanh ${product.name} vào giỏ`}
            className="md:hidden absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#C86D51] text-white shadow-lg transition-colors hover:bg-[#B35B40] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {added ? (
              <Check className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6E665E]">
            <span>{product.category?.name || "Decor"}</span>
            {product.style && <span>{product.style}</span>}
          </div>
          <h3 className="mt-2 line-clamp-2 font-sans text-[15px] font-medium leading-snug text-[#1E1C1A] transition-colors group-hover:text-[#C86D51]">
            {product.name}
          </h3>
          {product.material && (
            <p className="mt-1 text-xs text-[#6E665E]">
              Chất liệu: {product.material}
            </p>
          )}
          {uniqueColors.length > 0 && (
            <div
              aria-label="Màu sắc có sẵn"
              className="mt-2.5 flex items-center gap-1.5"
            >
              {uniqueColors.map((color) => (
                <span
                  key={color}
                  title={color}
                  className="h-3 w-3 rounded-full border border-[#1E1C1A]/20"
                  style={{ backgroundColor: resolveSwatchColor(color) }}
                />
              ))}
            </div>
          )}
        </div>

        <div className="mt-4 flex items-baseline justify-between border-t border-[#E6DFD5] pt-3">
          <p className="text-sm font-semibold tabular-nums text-[#1E1C1A]">
            {hasRange
              ? `Từ ${formatCurrency(minPrice)}`
              : formatCurrency(minPrice)}
          </p>
          <span className="text-[11px] font-medium text-[#6E665E] transition-colors group-hover:text-[#1E1C1A]">
            Chi tiết →
          </span>
        </div>
      </div>
    </Link>
  );
}
