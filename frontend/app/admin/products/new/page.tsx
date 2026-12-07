import Link from "next/link";
import { ProductForm } from "@/components/features/admin/ProductForm";
import { ROUTES } from "@/constants/routes";

export default function NewAdminProductPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link
            href={ROUTES.ADMIN.PRODUCTS}
            className="text-xs font-medium text-zinc-500 hover:text-zinc-900"
          >
            ← Quay lại danh sách sản phẩm
          </Link>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-zinc-900">
            Thêm sản phẩm mới
          </h1>
        </div>
      </div>

      <ProductForm mode="create" />
    </div>
  );
}

