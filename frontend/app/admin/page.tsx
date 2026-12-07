"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Package,
  FolderTree,
  AlertTriangle,
  TrendingUp,
  Plus,
  ArrowUpRight,
  ArrowRight,
} from "lucide-react";
import { adminCatalogService } from "@/services/admin.catalog.service";
import { AdminDashboardSummary } from "@/types/product.types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { ROUTES } from "@/constants/routes";

export default function AdminDashboardPage() {
  const [summary, setSummary] = useState<AdminDashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    adminCatalogService
      .getDashboardSummary()
      .then((res) => {
        if (!active) return;
        setSummary(res.data);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Không thể tải dữ liệu tổng quan"
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const focusRing =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C86D51] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF8F5]";

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E6DFD5] pb-6">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C86D51]">
            Atelier Overview
          </span>
          <h1 className="mt-1.5 font-sans text-3xl sm:text-4xl font-semibold tracking-tight text-balance text-[#1E1C1A]">
            Bảng điều khiển Quản trị
          </h1>
          <p className="mt-1 text-xs text-[#6E665E]">
            Theo dõi nhanh tồn kho, danh mục và sản phẩm trong hệ thống Sunset Studio.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={ROUTES.ADMIN.PRODUCT_NEW}
            className={`inline-flex items-center gap-1.5 rounded-full bg-[#C86D51] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#B35B40] ${focusRing}`}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Thêm sản phẩm mới
          </Link>
          <Link
            href={ROUTES.ADMIN.CATEGORIES}
            className={`rounded-full border border-[#E6DFD5] bg-[#F2ECE4]/70 px-4 py-2.5 text-xs font-semibold text-[#1E1C1A] transition-colors hover:bg-[#F2ECE4] ${focusRing}`}
          >
            Quản lý danh mục
          </Link>
          <Link
            href="/products"
            className={`inline-flex items-center gap-1 rounded-full border border-[#E6DFD5] bg-[#FAF8F5] px-4 py-2.5 text-xs font-semibold text-[#1E1C1A] transition-colors hover:bg-[#F2ECE4] ${focusRing}`}
          >
            Xem Storefront
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-32 animate-pulse rounded-xl border border-[#E6DFD5] bg-[#F2ECE4]/60 p-6"
            />
          ))}
        </div>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-[#E6DFD5] bg-[#F2ECE4]/65 p-5 transition-[border-color,background-color] hover:border-[#C86D51]/40 hover:bg-[#F2ECE4]">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-[#6E665E]">Tổng sản phẩm</p>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FAF8F5] text-[#1E1C1A] border border-[#E6DFD5]">
                  <Package className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 font-sans text-3xl font-semibold tabular-nums text-[#1E1C1A]">
                {summary?.totalProducts ?? 0}
              </p>
              <p className="mt-1.5 text-[11px] tabular-nums text-[#6E665E]">
                {summary?.activeProducts ?? 0} đang bán ·{" "}
                {summary?.draftProducts ?? 0} bản nháp
              </p>
            </div>

            <div className="rounded-xl border border-[#E6DFD5] bg-[#F2ECE4]/65 p-5 transition-[border-color,background-color] hover:border-[#C86D51]/40 hover:bg-[#F2ECE4]">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-[#6E665E]">
                  Danh mục sản phẩm
                </p>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FAF8F5] text-[#4A5D4E] border border-[#E6DFD5]">
                  <FolderTree className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 font-sans text-3xl font-semibold tabular-nums text-[#1E1C1A]">
                {summary?.totalCategories ?? 0}
              </p>
              <p className="mt-1.5 text-[11px] text-[#6E665E]">
                Cây danh mục tối đa 3 cấp
              </p>
            </div>

            <div className="rounded-xl border border-[#E6DFD5] bg-[#F2ECE4]/65 p-5 transition-[border-color,background-color] hover:border-[#C86D51]/40 hover:bg-[#F2ECE4]">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-[#6E665E]">
                  Sắp hết hàng (≤{" "}
                  <span className="tabular-nums">
                    {summary?.lowStockThreshold ?? 5}
                  </span>
                  )
                </p>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FAF8F5] text-[#C86D51] border border-[#E6DFD5]">
                  <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p
                className={`mt-3 font-sans text-3xl font-semibold tabular-nums ${
                  (summary?.lowStockVariantsCount ?? 0) > 0
                    ? "text-[#C86D51]"
                    : "text-[#1E1C1A]"
                }`}
              >
                {summary?.lowStockVariantsCount ?? 0}
              </p>
              <p className="mt-1.5 text-[11px] text-[#6E665E]">
                Cần kiểm tra bổ sung tồn kho
              </p>
            </div>

            <div className="rounded-xl border border-[#E6DFD5] bg-[#F2ECE4]/65 p-5 transition-[border-color,background-color] hover:border-[#C86D51]/40 hover:bg-[#F2ECE4]">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-[#6E665E]">
                  Doanh thu / Đơn mới
                </p>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FAF8F5] text-[#5C4332] border border-[#E6DFD5]">
                  <TrendingUp className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 font-sans text-3xl font-semibold tabular-nums text-[#1E1C1A]">
                {formatCurrency(summary?.todayRevenue ?? 0)}
              </p>
              <p className="mt-1.5 text-[11px] tabular-nums text-[#6E665E]">
                {summary?.newOrdersCount ?? 0} đơn mới hôm nay
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Cảnh báo sắp hết hàng */}
            <div className="overflow-hidden rounded-xl border border-[#E6DFD5] bg-[#FAF8F5]">
              <div className="flex items-center justify-between border-b border-[#E6DFD5] bg-[#F2ECE4]/60 px-5 py-4">
                <h2 className="font-sans text-lg font-semibold text-[#1E1C1A]">
                  Cảnh báo biến thể sắp hết hàng
                </h2>
                <Link
                  href={ROUTES.ADMIN.PRODUCTS}
                  className={`inline-flex items-center gap-1 text-xs font-semibold text-[#6E665E] transition-colors hover:text-[#C86D51] ${focusRing}`}
                >
                  Tất cả sản phẩm
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
              {summary?.lowStockVariants &&
              summary.lowStockVariants.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-[#F2ECE4]/40 text-[11px] font-semibold uppercase tracking-wider text-[#6E665E]">
                      <tr>
                        <th className="px-4 py-3">Sản phẩm / SKU</th>
                        <th className="px-4 py-3">Phân loại</th>
                        <th className="px-4 py-3 text-right">Tồn kho</th>
                      </tr>
                    </thead>
                    <tbody>
                      {summary.lowStockVariants.map((item) => (
                        <tr
                          key={item.variantId}
                          className="border-t border-[#E6DFD5] text-xs transition-colors hover:bg-[#F2ECE4]/40"
                        >
                          <td className="px-4 py-3">
                            <Link
                              href={`/admin/products/${item.productId}/edit`}
                              className={`font-semibold text-[#1E1C1A] hover:text-[#C86D51] hover:underline ${focusRing}`}
                            >
                              {item.productName}
                            </Link>
                            <p className="text-[11px] text-[#6E665E]">
                              SKU: {item.sku}
                            </p>
                          </td>
                          <td className="px-4 py-3 text-[#6E665E]">
                            {[item.color, item.size].filter(Boolean).join(" / ") ||
                              "Mặc định"}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <span
                              className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                                item.stockQuantity === 0
                                  ? "bg-red-100 text-red-700"
                                  : "bg-[#C86D51]/15 text-[#C86D51]"
                              }`}
                            >
                              {item.stockQuantity === 0
                                ? "Hết hàng"
                                : `Còn ${item.stockQuantity}`}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-8 text-center text-xs text-[#6E665E]">
                  Không có biến thể nào sắp hết hàng.
                </div>
              )}
            </div>

            {/* Sản phẩm mới tạo gần đây */}
            <div className="overflow-hidden rounded-xl border border-[#E6DFD5] bg-[#FAF8F5]">
              <div className="flex items-center justify-between border-b border-[#E6DFD5] bg-[#F2ECE4]/60 px-5 py-4">
                <h2 className="font-sans text-lg font-semibold text-[#1E1C1A]">
                  Sản phẩm mới tạo gần đây
                </h2>
                <Link
                  href={ROUTES.ADMIN.PRODUCT_NEW}
                  className={`inline-flex items-center gap-1 text-xs font-semibold text-[#C86D51] hover:underline ${focusRing}`}
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Thêm mới
                </Link>
              </div>
              {summary?.recentProducts && summary.recentProducts.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-[#F2ECE4]/40 text-[11px] font-semibold uppercase tracking-wider text-[#6E665E]">
                      <tr>
                        <th className="px-4 py-3">Tên sản phẩm</th>
                        <th className="px-4 py-3">Giá gốc</th>
                        <th className="px-4 py-3">Trạng thái</th>
                      </tr>
                    </thead>
                    <tbody>
                      {summary.recentProducts.map((p) => (
                        <tr
                          key={p.id}
                          className="border-t border-[#E6DFD5] text-xs transition-colors hover:bg-[#F2ECE4]/40"
                        >
                          <td className="px-4 py-3">
                            <Link
                              href={`/admin/products/${p.id}/edit`}
                              className={`font-semibold text-[#1E1C1A] hover:text-[#C86D51] hover:underline ${focusRing}`}
                            >
                              {p.name}
                            </Link>
                            {p.createdAt && (
                              <p className="text-[11px] tabular-nums text-[#6E665E]">
                                {formatDate(p.createdAt)}
                              </p>
                            )}
                          </td>
                          <td className="px-4 py-3 font-medium tabular-nums text-[#1E1C1A]">
                            {formatCurrency(p.basePrice)}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                p.isActive
                                  ? "bg-[#4A5D4E]/15 text-[#4A5D4E]"
                                  : "bg-[#E6E2DC] text-[#6E665E]"
                              }`}
                            >
                              {p.isActive ? "Đang bán" : "Bản nháp"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-8 text-center text-xs text-[#6E665E]">
                  Chưa có sản phẩm nào trong hệ thống.
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
