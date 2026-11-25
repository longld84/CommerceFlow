export default function AdminChatPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
        Trung tâm Chăm sóc khách hàng (Realtime Chat)
      </h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-[600px] border rounded-xl bg-white overflow-hidden">
        {/* Danh sách khách hàng */}
        <div className="border-r p-4 bg-zinc-50">
          <h3 className="font-semibold text-xs text-zinc-600 uppercase tracking-wider mb-4">
            Khách hàng trực tuyến
          </h3>
          <p className="text-xs text-zinc-400 italic">Chưa có hội thoại nào.</p>
        </div>

        {/* Khung chat */}
        <div className="md:col-span-2 flex flex-col justify-center items-center p-8 text-zinc-400 text-sm">
          Chọn một cuộc trò chuyện để bắt đầu tư vấn góc decor.
        </div>
      </div>
    </div>
  );
}

