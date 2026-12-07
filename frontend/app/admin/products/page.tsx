"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { adminCatalogService } from "@/services/admin.catalog.service";
import { Category, Product } from "@/types/product.types";
import { formatCurrency } from "@/lib/utils";
import { ROUTES } from "@/constants/routes";
import { AdminConfirmDialog } from "@/components/features/admin/AdminConfirmDialog";
import { useToastStore } from "@/store/useToastStore";

export default function AdminProductsPage() {
  const toast = useToastStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [keyword, setKeyword] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchProducts = useCallback(async () => {
    try {
      const res = await adminCatalogService.getProducts({
        page,
        size: 10,
        keyword: keyword.trim() || undefined,
        categoryId: categoryId ? Number(categoryId) : undefined,
        isActive: statusFilter === "" ? undefined : statusFilter === "true",
      });
      setProducts(res.data?.content || []);
      setTotalPages(res.data?.totalPages || 0);
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Không thể tải danh sách sản phẩm"
      );
    } finally {
      setLoading(false);
    }
  }, [page, keyword, categoryId, statusFilter]);

  useEffect(() => {
    let active = true;
    adminCatalogService
      .getProducts({
        page,
        size: 10,
        keyword: keyword.trim() || undefined,
        categoryId: categoryId ? Number(categoryId) : undefined,
        isActive: statusFilter === "" ? undefined : statusFilter === "true",
      })
      .then((res) => {
        if (!active) return;
        setProducts(res.data?.content || []);
        setTotalPages(res.data?.totalPages || 0);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Không thể tải danh sách sản phẩm"
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, keyword, categoryId, statusFilter]);

  useEffect(() => {
    adminCatalogService
      .getCategories()
      .then((res) => setCategories(res.data || []))
      .catch(() => {});
  }, []);

  const flatCategoryOptions = useMemo(() => {
    const result: { id: number; label: string }[] = [];
    const walk = (nodes: Category[], prefix: string) => {
      for (const node of nodes) {
        result.push({ id: node.id, label: `${prefix}${node.name}` });
        if (node.children?.length) walk(node.children, `${prefix}── `);
      }
    };
    walk(categories, "");
    return result;
  }, [categories]);

  const handleToggleStatus = async (product: Product) => {
    setError(null);
    const nextActive = !product.isActive;
    try {
      await adminCatalogService.updateProductStatus(product.id, nextActive);
      toast.success(
        "Cập nhật trạng thái thành công",
        `"${product.name}" đã chuyển sang ${nextActive ? "Đang bán" : "Bản nháp"}.`
      );
      await fetchProducts();
    } catch (err) {
      const reason =
        err instanceof Error ? err.message : "Không thể đổi trạng thái";
      setError(reason);
      toast.error("Đổi trạng thái thất bại", reason);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError(null);
    const targetName = deleteTarget.name;
    try {
      await adminCatalogService.deleteProduct(deleteTarget.id);
      setDeleteTarget(null);
      toast.success("Xóa sản phẩm thành công", `Đã xóa "${targetName}".`);
      await fetchProducts();
    } catch (err) {
      const reason =
        err instanceof Error ? err.message : "Xóa sản phẩm thất bại";
      setError(reason);
      toast.error("Xóa sản phẩm thất bại", reason);
    } finally {
      setDeleting(false);
    }
  };

  const focusRing =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C86D51] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF8F5]";
  const inputClass =
    "rounded-xl border border-[#E6DFD5] bg-[#FAF8F5] px-3.5 py-2 text-xs text-[#1E1C1A] transition-colors focus-visible:border-[#C86D51] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C86D51]/30";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E6DFD5] pb-5">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C86D51]">
            Catalog Management
          </span>
          <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-balance text-[#1E1C1A]">
            Quản lý Sản phẩm &amp; Biến thể
          </h1>
          <p className="mt-1 text-xs text-[#6E665E]">
            Quản lý danh sách sản phẩm, tồn kho biến thể và trạng thái mở bán.
          </p>
        </div>
        <Link
          href={ROUTES.ADMIN.PRODUCT_NEW}
          className={`inline-flex items-center gap-1.5 rounded-full bg-[#C86D51] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#B35B40] ${focusRing}`}
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Thêm sản phẩm mới
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E665E]"
            aria-hidden="true"
          />
          <input
            type="text"
            aria-label="Tìm kiếm sản phẩm theo tên, chất liệu, phong cách"
            value={keyword}
            onChange={(e) => {
              setPage(0);
              setKeyword(e.target.value);
            }}
            placeholder="Tìm theo tên, chất liệu, phong cách…"
            className={`${inputClass} w-72 pl-9`}
          />
        </div>
        <select
          aria-label="Lọc theo danh mục"
          value={categoryId}
          onChange={(e) => {
            setPage(0);
            setCategoryId(e.target.value);
          }}
          className={inputClass}
        >
          <option value="">Tất cả danh mục</option>
          {flatCategoryOptions.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.label}
            </option>
          ))}
        </select>
        <select
          aria-label="Lọc theo trạng thái mở bán"
          value={statusFilter}
          onChange={(e) => {
            setPage(0);
            setStatusFilter(e.target.value);
          }}
          className={inputClass}
        >
          <option value="">Tất cả trạng thái</option>
          <option value="true">Đang mở bán</option>
          <option value="false">Bản nháp / Đang ẩn</option>
        </select>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
        >
          {error}
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-[#E6DFD5] bg-[#FAF8F5]">
        {loading ? (
          <div className="p-8 text-center text-sm text-[#6E665E]">
            Đang tải sản phẩm…
          </div>
        ) : products.length > 0 ? (
          <table className="w-full text-left">
            <thead className="bg-[#F2ECE4]/70 text-[11px] font-semibold uppercase tracking-wider text-[#6E665E]">
              <tr>
                <th className="px-4 py-3.5">Sản phẩm</th>
                <th className="px-4 py-3.5">Danh mục</th>
                <th className="px-4 py-3.5">Phong cách / Chất liệu</th>
                <th className="px-4 py-3.5">Giá gốc</th>
                <th className="px-4 py-3.5">Tổng tồn kho</th>
                <th className="px-4 py-3.5">Trạng thái</th>
                <th className="px-4 py-3.5 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const thumb =
                  p.images?.find((i) => i.isThumbnail)?.imageUrl ||
                  p.images?.[0]?.imageUrl;
                const totalStock =
                  p.variants?.reduce(
                    (sum, v) => sum + (v.stockQuantity || 0),
                    0
                  ) ?? 0;

                return (
                  <tr
                    key={p.id}
                    className="border-t border-[#E6DFD5] transition-colors hover:bg-[#F2ECE4]/40"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={p.name}
                            width={40}
                            height={40}
                            loading="lazy"
                            className="h-10 w-10 shrink-0 rounded-lg border border-[#E6DFD5] bg-[#F2ECE4] object-cover"
                          />
                        ) : (
                          <div className="h-10 w-10 shrink-0 rounded-lg border border-[#E6DFD5] bg-[#F2ECE4]" />
                        )}
                        <div className="min-w-0">
                          <Link
                            href={`/admin/products/${p.id}/edit`}
                            className={`text-sm font-semibold text-[#1E1C1A] hover:text-[#C86D51] hover:underline ${focusRing}`}
                          >
                            {p.name}
                          </Link>
                          <p className="text-[11px] tabular-nums text-[#6E665E]">
                            {p.variants?.length || 0} biến thể · {p.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#6E665E]">
                      {p.category?.name || "—"}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#6E665E]">
                      {[p.style, p.material].filter(Boolean).join(" / ") || "—"}
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold tabular-nums text-[#1E1C1A]">
                      {formatCurrency(p.basePrice)}
                    </td>
                    <td className="px-4 py-3 text-xs tabular-nums text-[#1E1C1A]">
                      {totalStock}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(p)}
                        aria-label={`Đổi trạng thái ${p.name} (hiện tại: ${
                          p.isActive ? "Đang bán" : "Bản nháp"
                        })`}
                        className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${focusRing} ${
                          p.isActive
                            ? "bg-[#4A5D4E]/15 text-[#4A5D4E] hover:bg-[#4A5D4E]/25"
                            : "bg-[#E6E2DC] text-[#6E665E] hover:bg-[#DFD7CC]"
                        }`}
                      >
                        {p.isActive ? "Đang bán" : "Bản nháp"}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                      <Link
                        href={`/admin/products/${p.id}/edit`}
                        className={`inline-block rounded-lg border border-[#E6DFD5] bg-[#FAF8F5] px-3 py-1.5 text-xs font-medium text-[#1E1C1A] transition-colors hover:bg-[#F2ECE4] ${focusRing}`}
                      >
                        Sửa
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(p)}
                        className={`rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 ${focusRing}`}
                      >
                        Xóa
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="p-8 text-center text-sm text-[#6E665E]">
            Chưa có sản phẩm nào phù hợp.{" "}
            <Link
              href={ROUTES.ADMIN.PRODUCT_NEW}
              className="font-semibold text-[#C86D51] underline"
            >
              Tạo sản phẩm đầu tiên
            </Link>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={page <= 0}
            onClick={() => setPage((p) => p - 1)}
            className={`rounded-full border border-[#E6DFD5] bg-[#FAF8F5] px-4 py-1.5 text-xs font-medium text-[#1E1C1A] transition-colors hover:bg-[#F2ECE4] disabled:opacity-40 ${focusRing}`}
          >
            Trước
          </button>
          <span className="text-xs tabular-nums text-[#6E665E]">
            Trang {page + 1} / {totalPages}
          </span>
          <button
            type="button"
            disabled={page + 1 >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className={`rounded-full border border-[#E6DFD5] bg-[#FAF8F5] px-4 py-1.5 text-xs font-medium text-[#1E1C1A] transition-colors hover:bg-[#F2ECE4] disabled:opacity-40 ${focusRing}`}
          >
            Sau
          </button>
        </div>
      )}

      <AdminConfirmDialog
        open={Boolean(deleteTarget)}
        title="Xóa sản phẩm"
        description={`Bạn có chắc muốn xóa vĩnh viễn sản phẩm "${
          deleteTarget?.name || ""
        }"? Hành động này không thể hoàn tác.`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => !deleting && setDeleteTarget(null)}
      />
    </div>
  );
}
