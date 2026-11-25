import Link from "next/link";
import { ROUTES } from "@/constants/routes";

export default function AdminSidebar() {
  return (
    <aside className="w-64 bg-zinc-900 text-zinc-100 flex flex-col p-4 shrink-0">
      <div className="text-lg font-bold py-2 border-b border-zinc-800">
        CommerceFlow Admin
      </div>
      <nav className="mt-6 flex flex-col gap-2 text-sm">
        <Link href={ROUTES.ADMIN.DASHBOARD} className="px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700">
          Tổng quan
        </Link>
        <Link href={ROUTES.ADMIN.PRODUCTS} className="px-3 py-2 rounded-lg hover:bg-zinc-800">
          Sản phẩm & Biến thể
        </Link>
        <Link href={ROUTES.ADMIN.CATEGORIES} className="px-3 py-2 rounded-lg hover:bg-zinc-800">
          Danh mục
        </Link>
        <Link href={ROUTES.ADMIN.ORDERS} className="px-3 py-2 rounded-lg hover:bg-zinc-800">
          Đơn hàng
        </Link>
        <Link href="/admin/coupons" className="px-3 py-2 rounded-lg hover:bg-zinc-800">
          Mã giảm giá
        </Link>
        <Link href="/admin/chat" className="px-3 py-2 rounded-lg hover:bg-zinc-800">
          CSKH Realtime
        </Link>
        <Link href={ROUTES.HOME} className="mt-auto px-3 py-2 text-xs text-zinc-400 hover:text-white">
          ← Quay về cửa hàng
        </Link>
      </nav>
    </aside>
  );
}

