"use client";

import { Category, ProductFilterOptions } from "@/types/product.types";
import { formatCurrency } from "@/lib/utils";

interface ProductFiltersSidebarProps {
  categories: Category[];
  filterOptions: ProductFilterOptions;
  selectedCategorySlug: string;
  selectedStyle: string;
  selectedMaterial: string;
  minPrice: string;
  maxPrice: string;
  onChangeFilter: (updates: Record<string, string | undefined>) => void;
  onReset: () => void;
}

export function ProductFiltersSidebar({
  categories,
  filterOptions,
  selectedCategorySlug,
  selectedStyle,
  selectedMaterial,
  minPrice,
  maxPrice,
  onChangeFilter,
  onReset,
}: ProductFiltersSidebarProps) {
  const renderCategoryNode = (cat: Category, depth = 0) => (
    <div key={cat.id} style={{ paddingLeft: `${depth * 12}px` }} className="space-y-1">
      <button
        type="button"
        onClick={() =>
          onChangeFilter({
            categorySlug: selectedCategorySlug === cat.slug ? undefined : cat.slug,
          })
        }
        className={`w-full rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
          selectedCategorySlug === cat.slug
            ? "bg-zinc-900 font-semibold text-white"
            : "text-zinc-700 hover:bg-zinc-100"
        }`}
      >
        {cat.name}
      </button>
      {cat.children?.map((child) => renderCategoryNode(child, depth + 1))}
    </div>
  );

  return (
    <div className="space-y-6 rounded-2xl border border-zinc-200 bg-white p-5">
      <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
        <h3 className="text-sm font-bold text-zinc-900">Bộ lọc sản phẩm</h3>
        <button
          type="button"
          onClick={onReset}
          className="text-xs font-medium text-zinc-500 hover:text-zinc-900"
        >
          Đặt lại
        </button>
      </div>

      {/* Danh mục */}
      <div>
        <h4 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-zinc-500">
          Danh mục
        </h4>
        <div className="space-y-1">
          {categories.length > 0 ? (
            categories.map((cat) => renderCategoryNode(cat))
          ) : (
            <p className="text-xs text-zinc-400">Chưa có danh mục</p>
          )}
        </div>
      </div>

      {/* Phong cách */}
      {filterOptions.styles.length > 0 && (
        <div>
          <h4 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Phong cách
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {filterOptions.styles.map((style) => (
              <button
                key={style}
                type="button"
                onClick={() =>
                  onChangeFilter({
                    style: selectedStyle === style ? undefined : style,
                  })
                }
                className={`rounded-full border px-3 py-1 text-xs transition ${
                  selectedStyle === style
                    ? "border-zinc-900 bg-zinc-900 text-white"
                    : "border-zinc-200 text-zinc-700 hover:border-zinc-400"
                }`}
              >
                {style}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Chất liệu */}
      {filterOptions.materials.length > 0 && (
        <div>
          <h4 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Chất liệu
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {filterOptions.materials.map((material) => (
              <button
                key={material}
                type="button"
                onClick={() =>
                  onChangeFilter({
                    material: selectedMaterial === material ? undefined : material,
                  })
                }
                className={`rounded-full border px-3 py-1 text-xs transition ${
                  selectedMaterial === material
                    ? "border-zinc-900 bg-zinc-900 text-white"
                    : "border-zinc-200 text-zinc-700 hover:border-zinc-400"
                }`}
              >
                {material}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Khoảng giá */}
      <div>
        <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
          Khoảng giá (VNĐ)
        </h4>
        {filterOptions.maxPrice > 0 && (
          <p className="mb-2 text-[11px] text-zinc-400">
            Từ {formatCurrency(filterOptions.minPrice)} – {formatCurrency(filterOptions.maxPrice)}
          </p>
        )}
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            placeholder="Từ"
            value={minPrice}
            onChange={(e) => onChangeFilter({ minPrice: e.target.value || undefined })}
            className="w-full rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none"
          />
          <input
            type="number"
            min={0}
            placeholder="Đến"
            value={maxPrice}
            onChange={(e) => onChangeFilter({ maxPrice: e.target.value || undefined })}
            className="w-full rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}

