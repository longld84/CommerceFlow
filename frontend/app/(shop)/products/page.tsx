export const metadata = {
  title: "Cửa hàng sản phẩm | CommerceFlow",
  description: "Danh sách sản phẩm decor và nội thất phong cách Minimalist, Nordic, Vintage",
};

export default function ProductsPage() {
  return (
    <div className="container mx-auto px-4 py-8 sm:px-6">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar lọc sản phẩm */}
        <aside className="w-full md:w-64 shrink-0">
          <div className="border rounded-xl p-4 bg-white sticky top-20">
            <h3 className="font-semibold text-zinc-900 mb-4">Bộ lọc</h3>
            <p className="text-xs text-zinc-500">Lọc theo chất liệu, phong cách, khoảng giá...</p>
          </div>
        </aside>

        {/* Danh sách sản phẩm */}
        <main className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 mb-6">
            Tất cả sản phẩm decor
          </h1>
          <p className="text-sm text-zinc-500 italic">Đang tải sản phẩm...</p>
        </main>
      </div>
    </div>
  );
}

