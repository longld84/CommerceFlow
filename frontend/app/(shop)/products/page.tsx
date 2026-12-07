"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { productService, ProductFilterParams } from "@/services/product.service";
import { Category, Product, ProductFilterOptions } from "@/types/product.types";
import { ProductCard } from "@/components/features/product/ProductCard";
import { ProductFiltersSidebar } from "@/components/features/product/ProductFiltersSidebar";

function ShopCatalogContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const keyword = searchParams.get("keyword") || "";
  const categorySlug = searchParams.get("categorySlug") || "";
  const style = searchParams.get("style") || "";
  const material = searchParams.get("material") || "";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const sortBy = (searchParams.get("sortBy") as ProductFilterParams["sortBy"]) || "newest";
  const page = Number(searchParams.get("page") || "0");

  const [searchInput, setSearchInput] = useState(keyword);
  const [categories, setCategories] = useState<Category[]>([]);
  const [filterOptions, setFilterOptions] = useState<ProductFilterOptions>({
    styles: [],
    materials: [],
    minPrice: 0,
    maxPrice: 0,
  });
  const [products, setProducts] = useState<Product[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([productService.getCategories(), productService.getFilterOptions()]).then(
      ([catRes, filterRes]) => {
        if (catRes.status === "fulfilled") setCategories(catRes.value.data || []);
        if (filterRes.status === "fulfilled" && filterRes.value.data) {
          setFilterOptions(filterRes.value.data);
        }
      }
    );
  }, []);

  useEffect(() => {
    let active = true;

    const loadProducts = async () => {
      try {
        const res = await productService.getProducts({
          page,
          size: 12,
          keyword: keyword || undefined,
          categorySlug: categorySlug || undefined,
          style: style || undefined,
          material: material || undefined,
          minPrice: minPrice ? Number(minPrice) : undefined,
          maxPrice: maxPrice ? Number(maxPrice) : undefined,
          sortBy,
        });
        if (!active) return;
        setProducts(res.data?.content || []);
        setTotalPages(res.data?.totalPages || 0);
        setTotalElements(res.data?.totalElements || 0);
      } catch {
        if (active) {
          setProducts([]);
          setTotalPages(0);
          setTotalElements(0);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadProducts();

    return () => {
      active = false;
    };
  }, [page, keyword, categorySlug, style, material, minPrice, maxPrice, sortBy]);

  const updateParams = useCallback(
    (updates: Record<string, string | undefined>) => {
      const next = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([k, v]) => {
        if (v === undefined || v === "") {
          next.delete(k);
        } else {
          next.set(k, v);
        }
      });
      if (!("page" in updates)) {
        next.set("page", "0");
      }
      router.push(`/products?${next.toString()}`);
    },
    [router, searchParams]
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({ keyword: searchInput.trim() || undefined });
  };

  return (
    <div className="container mx-auto px-4 py-8 sm:px-6">
      <div className="flex flex-col md:flex-row gap-8">
        <aside className="w-full md:w-64 shrink-0">
          <div className="sticky top-20">
            <ProductFiltersSidebar
              categories={categories}
              filterOptions={filterOptions}
              selectedCategorySlug={categorySlug}
              selectedStyle={style}
              selectedMaterial={material}
              minPrice={minPrice}
              maxPrice={maxPrice}
              onChangeFilter={updateParams}
              onReset={() => router.push("/products")}
            />
          </div>
        </aside>

        <main className="flex-1 space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
                Cửa hàng sản phẩm Decor
              </h1>
              <p className="mt-1 text-xs text-zinc-500">
                Tìm thấy <strong>{totalElements}</strong> sản phẩm phù hợp
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <form onSubmit={handleSearchSubmit} className="flex">
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Tìm đèn, gốm, gỗ..."
                  className="w-48 rounded-l-lg border border-zinc-200 px-3 py-1.5 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-r-lg bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800"
                >
                  Tìm
                </button>
              </form>

              <select
                value={sortBy}
                onChange={(e) => updateParams({ sortBy: e.target.value })}
                className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs text-zinc-800 focus:border-zinc-900 focus:outline-none"
              >
                <option value="newest">Mới nhất</option>
                <option value="bestseller">Bán chạy</option>
                <option value="price_asc">Giá: Thấp → Cao</option>
                <option value="price_desc">Giá: Cao → Thấp</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="aspect-[3/4] animate-pulse rounded-2xl border border-zinc-200 bg-zinc-100"
                />
              ))}
            </div>
          ) : products.length > 0 ? (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-6">
                  <button
                    type="button"
                    disabled={page <= 0}
                    onClick={() => updateParams({ page: String(page - 1) })}
                    className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 disabled:opacity-40 hover:bg-zinc-100"
                  >
                    Trước
                  </button>
                  <span className="text-xs text-zinc-600">
                    Trang {page + 1} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page + 1 >= totalPages}
                    onClick={() => updateParams({ page: String(page + 1) })}
                    className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 disabled:opacity-40 hover:bg-zinc-100"
                  >
                    Sau
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-12 text-center">
              <p className="text-sm font-medium text-zinc-700">
                Không tìm thấy sản phẩm nào khớp với bộ lọc hiện tại.
              </p>
              <button
                type="button"
                onClick={() => router.push("/products")}
                className="mt-4 rounded-full bg-zinc-900 px-5 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
              >
                Xóa tất cả bộ lọc
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto px-4 py-12 text-center text-sm text-zinc-500">
          Đang tải cửa hàng...
        </div>
      }
    >
      <ShopCatalogContent />
    </Suspense>
  );
}
