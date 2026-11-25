export default function AdminProductsPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
          Quản lý Sản phẩm & Biến thể
        </h1>
        <button className="rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800">
          + Thêm sản phẩm mới
        </button>
      </div>
      <div className="border rounded-xl bg-white p-8 text-center text-sm text-zinc-500">
        Chưa có sản phẩm nào trong hệ thống.
      </div>
    </div>
  );
}

