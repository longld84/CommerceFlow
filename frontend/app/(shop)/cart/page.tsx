export const metadata = {
  title: "Giỏ hàng | Sunset Studio",
};

export default function CartPage() {
  return (
    <div className="container mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold tracking-tight text-zinc-900 mb-6">
        Giỏ hàng của bạn
      </h1>
      <div className="border rounded-xl p-8 bg-white text-center">
        <p className="text-sm text-zinc-500 mb-4">Giỏ hàng của bạn đang trống.</p>
        <a
          href="/products"
          className="inline-block rounded-full bg-zinc-900 px-6 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800 transition"
        >
          Tiếp tục mua sắm
        </a>
      </div>
    </div>
  );
}

