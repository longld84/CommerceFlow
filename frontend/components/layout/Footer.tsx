import Link from "next/link";

export default function Footer() {
  const focusRing =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C86D51] rounded";

  return (
    <footer className="border-t border-[#E6DFD5] bg-[#F2ECE4] text-[#1E1C1A]">
      <div className="container mx-auto px-4 py-14 sm:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-baseline gap-1.5">
              <span
                translate="no"
                className="font-serif text-3xl font-semibold tracking-tight text-[#1E1C1A]"
              >
                Sunset Studio
              </span>
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#C86D51]"
              />
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-[#6E665E]">
              Không gian nội thất Bắc Âu & đồ trang trí thủ công tinh tế. Tôn vinh chất liệu tự nhiên, ánh sáng dịu nhẹ và nhịp sống chậm.
            </p>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E665E]">
              Bộ sưu tập
            </h4>
            <ul className="space-y-2 text-sm text-[#1E1C1A]">
              <li>
                <Link
                  href="/products?style=Nordic"
                  className={`transition-colors hover:text-[#C86D51] ${focusRing}`}
                >
                  Nordic Living
                </Link>
              </li>
              <li>
                <Link
                  href="/products?style=Minimalist"
                  className={`transition-colors hover:text-[#C86D51] ${focusRing}`}
                >
                  Minimalist
                </Link>
              </li>
              <li>
                <Link
                  href="/products?style=Vintage"
                  className={`transition-colors hover:text-[#C86D51] ${focusRing}`}
                >
                  Warm Vintage
                </Link>
              </li>
              <li>
                <Link
                  href="/products"
                  className={`transition-colors hover:text-[#C86D51] ${focusRing}`}
                >
                  Tất cả sản phẩm
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E665E]">
              Hỗ trợ
            </h4>
            <ul className="space-y-2 text-sm text-[#6E665E]">
              <li>Giao hàng & Lắp đặt</li>
              <li>Đổi trả 30 ngày</li>
              <li>Chính sách bảo mật</li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E665E]">
              Atelier & Showroom
            </h4>
            <p className="text-sm tabular-nums text-[#6E665E] leading-relaxed">
              Thứ 2 – Chủ nhật: 09:00 – 21:00
              <br />
              hello@sunsetstudio.vn
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#E6DFD5] pt-6 text-xs text-[#6E665E] sm:flex-row">
          <p>© 2026 Sunset Studio. Warm Editorial Home & Decor.</p>
          <p className="font-serif italic text-sm text-[#1E1C1A]">
            Crafted for serene spaces.
          </p>
        </div>
      </div>
    </footer>
  );
}
