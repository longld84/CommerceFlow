"use client";

import { useState, ViewTransition } from "react";
import { ProductImage } from "@/types/product.types";

interface ProductGalleryProps {
  images: ProductImage[];
  productName: string;
  activeVariantImageUrl?: string;
  slug?: string;
}

export function ProductGallery({
  images,
  productName,
  activeVariantImageUrl,
  slug,
}: ProductGalleryProps) {
  const sortedImages = [...images].sort((a, b) => a.displayOrder - b.displayOrder);
  const initialIndex = Math.max(
    0,
    sortedImages.findIndex((img) => img.isThumbnail)
  );
  const [selectedIndex, setSelectedIndex] = useState(initialIndex);
  const [overrideUrl, setOverrideUrl] = useState<string | null>(activeVariantImageUrl || null);
  const [prevVariantUrl, setPrevVariantUrl] = useState<string | undefined>(activeVariantImageUrl);
  const [isZoomOpen, setIsZoomOpen] = useState(false);

  if (activeVariantImageUrl !== prevVariantUrl) {
    setPrevVariantUrl(activeVariantImageUrl);
    setOverrideUrl(activeVariantImageUrl || null);
  }

  const mainImageUrl = overrideUrl || sortedImages[selectedIndex]?.imageUrl || "";

  return (
    <div className="space-y-4">
      <div
        onClick={() => mainImageUrl && setIsZoomOpen(true)}
        className="group relative aspect-square w-full cursor-zoom-in overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100"
      >
        {mainImageUrl ? (
          slug ? (
            <ViewTransition
              name={`product-image-${slug}`}
              share="morph"
              default="none"
            >
              <img
                src={mainImageUrl}
                alt={productName}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
              />
            </ViewTransition>
          ) : (
            <img
              src={mainImageUrl}
              alt={productName}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
            />
          )
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-zinc-400">
            Chưa có hình ảnh sản phẩm
          </div>
        )}
        {mainImageUrl && (
          <span className="absolute right-3 bottom-3 rounded-full bg-white/85 px-3 py-1 text-[11px] font-medium text-zinc-700 shadow-sm backdrop-blur">
            Nhấn để phóng to
          </span>
        )}
      </div>

      {sortedImages.length > 1 && (
        <div className="grid grid-cols-5 gap-2.5">
          {sortedImages.map((img, idx) => (
            <button
              key={img.id ?? `${img.imageUrl}-${idx}`}
              type="button"
              onClick={() => {
                setSelectedIndex(idx);
                setOverrideUrl(img.imageUrl);
              }}
              className={`aspect-square overflow-hidden rounded-xl border-2 transition ${
                mainImageUrl === img.imageUrl
                  ? "border-zinc-900"
                  : "border-transparent hover:border-zinc-300"
              }`}
            >
              <img
                src={img.imageUrl}
                alt={`${productName} - ${idx + 1}`}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {isZoomOpen && mainImageUrl && (
        <div
          onClick={() => setIsZoomOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl bg-white">
            <img
              src={mainImageUrl}
              alt={productName}
              className="max-h-[85vh] w-auto object-contain"
            />
            <button
              type="button"
              onClick={() => setIsZoomOpen(false)}
              className="absolute top-3 right-3 rounded-full bg-zinc-900/80 px-3 py-1.5 text-xs font-semibold text-white hover:bg-zinc-900"
            >
              Đóng
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

