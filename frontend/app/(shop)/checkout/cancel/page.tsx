import Link from "next/link";

export const metadata = {
  title: "Đơn hàng đã hủy thanh toán | Sunset Studio",
};

export default function CheckoutCancelPage() {
  return (
    <div className="container mx-auto max-w-md py-16 px-4 text-center">
      <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-600 mb-6">
        <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </div>
      <h1 className="text-2xl font-bold tracking-tight text-zinc-900 mb-2">
        Thanh toán chưa hoàn tất
      </h1>
      <p className="text-sm text-zinc-600 mb-6">
        Giao dịch thanh toán PayOS đã bị hủy hoặc hết hạn. Giỏ hàng của bạn vẫn được giữ nguyên.
      </p>
      <div className="flex justify-center gap-4">
        <Link
          href="/checkout"
          className="rounded-full bg-zinc-900 px-6 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800 transition"
        >
          Thử thanh toán lại
        </Link>
        <Link
          href="/cart"
          className="rounded-full border border-zinc-300 px-6 py-2.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 transition"
        >
          Về giỏ hàng
        </Link>
      </div>
    </div>
  );
}

