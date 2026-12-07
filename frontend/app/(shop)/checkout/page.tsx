export const metadata = {
  title: "Thanh toán đơn hàng | Sunset Studio",
};

export default function CheckoutPage() {
  return (
    <div className="container mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold tracking-tight text-zinc-900 mb-6">
        Thông tin thanh toán & Đặt hàng
      </h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <div className="border rounded-xl p-6 bg-white shadow-sm">
            <h2 className="font-semibold text-zinc-900 mb-4">1. Địa chỉ giao hàng</h2>
            <p className="text-xs text-zinc-500">Chọn địa chỉ từ sổ địa chỉ hoặc nhập địa chỉ mới.</p>
          </div>
          <div className="border rounded-xl p-6 bg-white shadow-sm">
            <h2 className="font-semibold text-zinc-900 mb-4">2. Phương thức thanh toán</h2>
            <p className="text-xs text-zinc-500">Thanh toán khi nhận hàng (COD) hoặc Chuyển khoản QR PayOS.</p>
          </div>
        </div>

        <div>
          <div className="border rounded-xl p-6 bg-white shadow-sm sticky top-20">
            <h2 className="font-semibold text-zinc-900 mb-4">Tóm tắt đơn hàng</h2>
            <p className="text-xs text-zinc-500 mb-6">Chưa có sản phẩm nào được chọn.</p>
            <button className="w-full rounded-full bg-zinc-900 py-3 text-sm font-semibold text-white hover:bg-zinc-800 transition">
              Xác nhận đặt hàng
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

