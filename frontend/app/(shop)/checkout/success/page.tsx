import Link from "next/link";

export const metadata = {
  title: "Đặt hàng thành công | Sunset Studio",
};

export default function CheckoutSuccessPage() {
  return (
    <div className="container mx-auto max-w-md py-16 px-4 text-center">
      <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 mb-6">
        <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <h1 className="text-2xl font-bold tracking-tight text-zinc-900 mb-2">
        Thanh toán thành công!
      </h1>
      <p className="text-sm text-zinc-600 mb-6">
        Cảm ơn bạn đã tin tưởng Sunset Studio. Đơn hàng của bạn đang được xử lý và chuẩn bị giao.
      </p>
      <div className="flex justify-center gap-4">
        <Link
          href="/profile/orders"
          className="rounded-full bg-zinc-900 px-6 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800 transition"
        >
          Xem lịch sử đơn hàng
        </Link>
        <Link
          href="/products"
          className="rounded-full border border-zinc-300 px-6 py-2.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 transition"
        >
          Tiếp tục mua sắm
        </Link>
      </div>
    </div>
  );
}

