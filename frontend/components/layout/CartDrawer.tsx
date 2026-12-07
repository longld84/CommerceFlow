"use client";

import { useEffect } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { formatCurrency } from "@/lib/utils";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { items, updateQuantity, removeItem, totalAmount } = useCartStore();

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totalItemsCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const focusRing =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C86D51] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF8F5]";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      className="fixed inset-0 z-50 overflow-hidden overscroll-contain"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[#1E1C1A]/40 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      <div className="fixed inset-y-0 right-0 flex max-w-full pl-10">
        <div className="flex w-screen max-w-md flex-col justify-between border-l border-[#E6DFD5] bg-[#FAF8F5] p-6 text-[#1E1C1A] shadow-2xl overscroll-contain">
          <div className="flex flex-col overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#E6DFD5] pb-4">
              <div>
                <h2
                  id="cart-drawer-title"
                  className="font-serif text-2xl font-semibold tracking-tight text-[#1E1C1A]"
                >
                  Giỏ hàng của bạn
                </h2>
                <p className="text-xs tabular-nums text-[#6E665E]">
                  {items.length > 0
                    ? `${totalItemsCount} sản phẩm đã chọn`
                    : "Chưa có sản phẩm nào"}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng giỏ hàng"
                className={`flex h-10 w-10 items-center justify-center rounded-full border border-[#E6DFD5] text-[#6E665E] transition-colors hover:bg-[#F2ECE4] hover:text-[#1E1C1A] ${focusRing}`}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="py-16 text-center">
                <p className="font-serif text-lg text-[#1E1C1A]">
                  Giỏ hàng đang trống
                </p>
                <p className="mt-1 text-xs text-[#6E665E]">
                  Khám phá các thiết kế nội thất tinh tế để bắt đầu.
                </p>
              </div>
            ) : (
              <ul className="my-4 max-h-[62vh] flex-1 space-y-4 overflow-y-auto pr-1 overscroll-contain">
                {items.map((item) => (
                  <li
                    key={item.variantId}
                    className="flex gap-4 rounded-xl border border-[#E6DFD5] bg-[#F2ECE4]/60 p-3"
                  >
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-[#E6DFD5]">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.productName}
                          width={80}
                          height={80}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[10px] text-[#6E665E]">
                          Decor
                        </div>
                      )}
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-medium text-[#1E1C1A]">
                            {item.productName}
                          </h3>
                          {item.variantName && (
                            <p className="text-xs text-[#6E665E]">
                              {item.variantName}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.variantId)}
                          className={`rounded px-1.5 py-0.5 text-xs text-[#6E665E] transition-colors hover:text-[#C86D51] ${focusRing}`}
                        >
                          Xóa
                        </button>
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-full border border-[#D8CFC3] bg-[#FAF8F5] px-1.5 py-0.5 text-xs">
                          <button
                            type="button"
                            aria-label={`Giảm số lượng ${item.productName}`}
                            onClick={() =>
                              item.quantity > 1
                                ? updateQuantity(item.variantId, item.quantity - 1)
                                : removeItem(item.variantId)
                            }
                            className={`flex h-7 w-7 items-center justify-center rounded-full text-[#6E665E] transition-colors hover:text-[#1E1C1A] ${focusRing}`}
                          >
                            −
                          </button>
                          <span className="min-w-6 text-center font-medium tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Tăng số lượng ${item.productName}`}
                            onClick={() =>
                              updateQuantity(item.variantId, item.quantity + 1)
                            }
                            className={`flex h-7 w-7 items-center justify-center rounded-full text-[#6E665E] transition-colors hover:text-[#1E1C1A] ${focusRing}`}
                          >
                            +
                          </button>
                        </div>
                        <span className="text-sm font-semibold tabular-nums text-[#1E1C1A]">
                          {formatCurrency(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="space-y-3 border-t border-[#E6DFD5] pt-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#6E665E]">Tạm tính</span>
              <span className="font-serif text-xl font-semibold tabular-nums text-[#1E1C1A]">
                {formatCurrency(totalAmount())}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/cart"
                onClick={onClose}
                className={`flex items-center justify-center rounded-full border border-[#1E1C1A]/20 py-3 text-xs font-semibold uppercase tracking-wider text-[#1E1C1A] transition-colors hover:bg-[#F2ECE4] ${focusRing}`}
              >
                Xem giỏ hàng
              </Link>
              <Link
                href="/checkout"
                onClick={onClose}
                className={`flex items-center justify-center rounded-full bg-[#C86D51] py-3 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#B35B40] ${focusRing}`}
              >
                Thanh toán
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
