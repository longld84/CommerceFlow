interface ProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { slug } = await params;

  return (
    <div className="container mx-auto px-4 py-8 sm:px-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Gallery ảnh sản phẩm */}
        <div className="border rounded-xl bg-zinc-100 aspect-square flex items-center justify-center">
          <span className="text-xs text-zinc-500">Gallery ảnh phóng to</span>
        </div>

        {/* Thông tin & bộ chọn biến thể */}
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900 capitalize">
              {slug.replace(/-/g, " ")}
            </h1>
            <p className="text-2xl font-semibold text-zinc-900 mt-2">0 ₫</p>
          </div>

          <div className="border-t pt-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2">
              Biến thể (Màu sắc / Kích thước)
            </h4>
            <p className="text-xs text-zinc-400">Chọn biến thể để kiểm tra tồn kho & đổi giá.</p>
          </div>

          <button className="w-full rounded-full bg-zinc-900 py-3 text-sm font-semibold text-white hover:bg-zinc-800 transition">
            Thêm vào giỏ hàng
          </button>
        </div>
      </div>
    </div>
  );
}

