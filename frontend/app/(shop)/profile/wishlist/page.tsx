export const metadata = {
  title: "Sản phẩm yêu thích | Sunset Studio",
};

export default function WishlistPage() {
  return (
    <div className="container mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold tracking-tight text-zinc-900 mb-6">
        Danh sách yêu thích
      </h1>
      <div className="border rounded-xl p-8 bg-white text-center">
        <p className="text-sm text-zinc-500">Danh sách yêu thích của bạn đang trống.</p>
      </div>
    </div>
  );
}

