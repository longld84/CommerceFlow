"use client";

import { ProductVariant } from "@/types/product.types";

interface VariantSelectorProps {
  variants: ProductVariant[];
  selectedVariant: ProductVariant | null;
  onSelect: (variant: ProductVariant) => void;
}

export function VariantSelector({
  variants,
  selectedVariant,
  onSelect,
}: VariantSelectorProps) {
  if (!variants.length) {
    return null;
  }

  const colors = Array.from(new Set(variants.map((v) => v.color).filter(Boolean))) as string[];
  const sizes = Array.from(new Set(variants.map((v) => v.size).filter(Boolean))) as string[];

  const handleSelectAttribute = (type: "color" | "size", value: string) => {
    const currentColor = type === "color" ? value : selectedVariant?.color;
    const currentSize = type === "size" ? value : selectedVariant?.size;

    const exactMatch = variants.find(
      (v) =>
        (currentColor ? v.color === currentColor : true) &&
        (currentSize ? v.size === currentSize : true)
    );
    if (exactMatch) {
      onSelect(exactMatch);
      return;
    }

    const fallbackMatch = variants.find((v) =>
      type === "color" ? v.color === value : v.size === value
    );
    if (fallbackMatch) {
      onSelect(fallbackMatch);
    }
  };

  return (
    <div className="space-y-4">
      {colors.length > 0 && (
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Màu sắc:{" "}
            <strong className="text-zinc-900">{selectedVariant?.color || "—"}</strong>
          </span>
          <div className="mt-2 flex flex-wrap gap-2">
            {colors.map((color) => {
              const isSelected = selectedVariant?.color === color;
              const hasStock = variants.some((v) => v.color === color && v.stockQuantity > 0);
              return (
                <button
                  key={color}
                  type="button"
                  onClick={() => handleSelectAttribute("color", color)}
                  className={`rounded-full border px-4 py-1.5 text-xs font-medium transition ${
                    isSelected
                      ? "border-zinc-900 bg-zinc-900 text-white"
                      : hasStock
                        ? "border-zinc-300 bg-white text-zinc-800 hover:border-zinc-900"
                        : "border-zinc-200 bg-zinc-100 text-zinc-400 line-through"
                  }`}
                >
                  {color}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {sizes.length > 0 && (
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Kích thước:{" "}
            <strong className="text-zinc-900">{selectedVariant?.size || "—"}</strong>
          </span>
          <div className="mt-2 flex flex-wrap gap-2">
            {sizes.map((size) => {
              const isSelected = selectedVariant?.size === size;
              const hasStock = variants.some((v) => v.size === size && v.stockQuantity > 0);
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => handleSelectAttribute("size", size)}
                  className={`rounded-lg border px-3.5 py-1.5 text-xs font-medium transition ${
                    isSelected
                      ? "border-zinc-900 bg-zinc-900 text-white"
                      : hasStock
                        ? "border-zinc-300 bg-white text-zinc-800 hover:border-zinc-900"
                        : "border-zinc-200 bg-zinc-100 text-zinc-400 line-through"
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {colors.length === 0 && sizes.length === 0 && (
        <div className="flex flex-wrap gap-2">
          {variants.map((variant) => (
            <button
              key={variant.id}
              type="button"
              onClick={() => onSelect(variant)}
              className={`rounded-lg border px-3.5 py-1.5 text-xs font-medium transition ${
                selectedVariant?.id === variant.id
                  ? "border-zinc-900 bg-zinc-900 text-white"
                  : "border-zinc-300 bg-white text-zinc-800 hover:border-zinc-900"
              }`}
            >
              {variant.sku}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

