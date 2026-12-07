import { Plus } from "lucide-react";

export default function AdminCouponsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E6DFD5] pb-5">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C86D51]">
            Promotions
          </span>
          <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-balance text-[#1E1C1A]">
            Quản lý Mã giảm giá (Coupons)
          </h1>
        </div>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#C86D51] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#B35B40] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C86D51] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF8F5]"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Tạo mã coupon mới
        </button>
      </div>
      <div className="rounded-xl border border-[#E6DFD5] bg-[#F2ECE4]/50 p-10 text-center text-sm text-[#6E665E]">
        Chưa có mã giảm giá nào đang hoạt động.
      </div>
    </div>
  );
}
