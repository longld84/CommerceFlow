export default function AdminChatPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-[#E6DFD5] pb-5">
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C86D51]">
          Concierge
        </span>
        <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-balance text-[#1E1C1A]">
          Trung tâm Chăm sóc khách hàng (Realtime Chat)
        </h1>
      </div>
      <div className="grid h-[600px] grid-cols-1 overflow-hidden rounded-xl border border-[#E6DFD5] bg-[#FAF8F5] md:grid-cols-3">
        {/* Danh sách khách hàng */}
        <div className="border-b border-[#E6DFD5] bg-[#F2ECE4]/55 p-5 md:border-b-0 md:border-r">
          <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E665E]">
            Khách hàng trực tuyến
          </h3>
          <p className="text-xs italic text-[#6E665E]">
            Chưa có hội thoại nào.
          </p>
        </div>

        {/* Khung chat */}
        <div className="flex flex-col items-center justify-center p-8 text-sm text-[#6E665E] md:col-span-2">
          Chọn một cuộc trò chuyện để bắt đầu tư vấn góc decor.
        </div>
      </div>
    </div>
  );
}
