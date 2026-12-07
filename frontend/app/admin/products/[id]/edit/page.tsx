"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { adminCatalogService } from "@/services/admin.catalog.service";
import { Product } from "@/types/product.types";
import { ProductForm } from "@/components/features/admin/ProductForm";
import { ROUTES } from "@/constants/routes";

export default function EditAdminProductPage() {
  const params = useParams<{ id: string }>();
  const productId = Number(params?.id);

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!productId || Number.isNaN(productId)) return;
    let active = true;

    adminCatalogService
      .getProductById(productId)
      .then((res) => {
        if (!active) return;
        setProduct(res.data);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Không tìm thấy sản phẩm");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [productId]);

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={ROUTES.ADMIN.PRODUCTS}
          className="text-xs font-medium text-zinc-500 hover:text-zinc-900"
        >
          ← Quay lại danh sách sản phẩm
        </Link>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-900">
          Chỉnh sửa sản phẩm
        </h1>
      </div>

      {loading ? (
        <div className="rounded-xl border bg-white p-8 text-center text-sm text-zinc-500">
          Đang tải chi tiết sản phẩm...
        </div>
      ) : error || !product ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          {error || "Không tìm thấy sản phẩm"}
        </div>
      ) : (
        <ProductForm mode="edit" initialProduct={product} />
      )}
    </div>
  );
}

