export default function AdminOrdersPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-[#E6DFD5] pb-5">
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C86D51]">
          Orders &amp; Fulfillment
        </span>
        <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-balance text-[#1E1C1A]">
          Duyệt &amp; Quản lý Đơn hàng
        </h1>
      </div>
      <div className="rounded-xl border border-[#E6DFD5] bg-[#F2ECE4]/50 p-10 text-center text-sm text-[#6E665E]">
        Chưa có đơn hàng nào cần xử lý.
      </div>
    </div>
  );
}
