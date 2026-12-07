export const metadata = {
  title: "Lịch sử đơn hàng | Sunset Studio",
};

export default function OrdersPage() {
  return (
    <div className="container mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold tracking-tight text-zinc-900 mb-6">
        Lịch sử đơn hàng
      </h1>
      <div className="border rounded-xl p-8 bg-white text-center">
        <p className="text-sm text-zinc-500">Bạn chưa có đơn hàng nào.</p>
      </div>
    </div>
  );
}

