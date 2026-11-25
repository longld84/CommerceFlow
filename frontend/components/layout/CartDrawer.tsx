"use client";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white p-6 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center border-b pb-4">
              <h2 className="text-lg font-semibold text-zinc-900">Giỏ hàng của bạn</h2>
              <button onClick={onClose} className="text-zinc-400 hover:text-zinc-600">✕</button>
            </div>
            <div className="py-8 text-center text-sm text-zinc-500">
              Giỏ hàng đang trống.
            </div>
          </div>
          <div className="border-t pt-4">
            <button className="w-full rounded-full bg-zinc-900 py-3 text-sm font-semibold text-white hover:bg-zinc-800 transition">
              Tiến hành thanh toán
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

