export default function AdminCategoriesPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
          Quản lý Danh mục sản phẩm
        </h1>
        <button className="rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800">
          + Thêm danh mục mới
        </button>
      </div>
      <div className="border rounded-xl bg-white p-8 text-center text-sm text-zinc-500">
        Chưa có danh mục nào được tạo.
      </div>
    </div>
  );
}

