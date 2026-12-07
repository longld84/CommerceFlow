"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingBag, Search, User, LogOut, Sparkles, Menu, X } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { useAuthStore } from "@/store/useAuthStore";
import { useCartStore } from "@/store/useCartStore";
import { authService } from "@/services/auth.service";
import CartDrawer from "./CartDrawer";

export default function Header() {
  const router = useRouter();
  const { user, isAuthenticated, refreshToken, clearAuth } = useAuthStore();
  const { items, isOpen, setOpen } = useCartStore();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout = async () => {
    try {
      await authService.logout(refreshToken || undefined);
    } catch {
      // Ignore error on logout call
    } finally {
      clearAuth();
      setMobileMenuOpen(false);
      router.push(ROUTES.HOME);
    }
  };

  const cartCount = mounted
    ? items.reduce((sum, item) => sum + item.quantity, 0)
    : 0;

  const focusRing =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C86D51] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF8F5]";

  return (
    <>
      <div className="w-full bg-[#1E1C1A] text-[#FAF8F5]">
        <div className="container mx-auto flex items-center justify-center px-4 py-2 text-center text-[11px] font-medium tracking-[0.08em]">
          <p className="truncate">
            Miễn phí vận chuyển &amp; lắp đặt cho đơn hàng từ{" "}
            <span className="tabular-nums font-semibold text-[#E6D8C5]">
              3.000.000₫
            </span>
            {" · "}
            <Link
              href="/products"
              className="underline decoration-[#C86D51] underline-offset-4 transition-colors hover:text-[#E6D8C5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C86D51] rounded-sm"
            >
              Khám phá bộ sưu tập mới
            </Link>
          </p>
        </div>
      </div>

      <header
        className={`sticky top-0 z-40 w-full transition-[background-color,border-color,box-shadow] duration-500 ${
          scrolled
            ? "border-b border-[#E6DFD5]/90 bg-[#FAF8F5]/80 backdrop-blur-xl shadow-[0_8px_30px_rgb(30,28,26,0.04)]"
            : "border-b border-[#E6DFD5]/40 bg-[#FAF8F5]/65 backdrop-blur-md"
        }`}
      >
        <div className="container mx-auto flex h-20 items-center justify-between px-4 sm:px-8">
          <div className="flex items-center gap-4 md:gap-10">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? "Đóng menu điều hướng" : "Mở menu điều hướng"}
              aria-expanded={mobileMenuOpen}
              className={`flex md:hidden h-11 w-11 items-center justify-center rounded-xl border border-[#E6DFD5] text-[#1E1C1A] transition-colors hover:bg-[#F2ECE4] ${focusRing}`}
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>

            <Link
              href={ROUTES.HOME}
              translate="no"
              className={`group flex items-baseline gap-1.5 rounded-lg ${focusRing}`}
            >
              <span className="font-serif text-2xl sm:text-[26px] font-semibold tracking-tight text-[#1E1C1A]">
                Sunset Studio
              </span>
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-[#C86D51] transition-transform duration-300 group-hover:scale-125"
              />
            </Link>

            <nav
              aria-label="Điều hướng chính"
              className="hidden md:flex items-center gap-8 text-xs font-medium uppercase tracking-[0.16em] text-[#6E665E]"
            >
              <Link
                href={ROUTES.HOME}
                className={`rounded-md py-1 transition-colors hover:text-[#1E1C1A] ${focusRing}`}
              >
                Trang chủ
              </Link>
              <Link
                href="/products"
                className={`rounded-md py-1 transition-colors hover:text-[#1E1C1A] ${focusRing}`}
              >
                Cửa hàng
              </Link>
              <Link
                href="/products?style=Nordic"
                className={`rounded-md py-1 transition-colors hover:text-[#1E1C1A] ${focusRing}`}
              >
                Nordic Edit
              </Link>
              {mounted && user?.role === "ADMIN" && (
                <Link
                  href={ROUTES.ADMIN.DASHBOARD}
                  className={`inline-flex items-center gap-1 rounded-full bg-[#F2ECE4] px-3 py-1 text-[11px] font-semibold tracking-wider text-[#C86D51] border border-[#E6DFD5] transition-colors hover:bg-[#E6DFD5] ${focusRing}`}
                >
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  Quản trị
                </Link>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3.5">
            <Link
              href="/products"
              aria-label="Tìm kiếm sản phẩm"
              className={`hidden sm:flex h-10 w-10 items-center justify-center rounded-full text-[#1E1C1A] transition-colors hover:bg-[#F2ECE4] ${focusRing}`}
            >
              <Search className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label={`Mở giỏ hàng (${cartCount} sản phẩm)`}
              className={`relative flex h-10 items-center gap-2 rounded-full border border-[#E6DFD5] bg-[#F2ECE4]/80 px-4 text-xs font-medium text-[#1E1C1A] transition-[background-color,border-color] hover:border-[#C86D51]/50 hover:bg-[#F2ECE4] ${focusRing}`}
            >
              <ShoppingBag className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
              <span className="hidden sm:inline">Giỏ hàng</span>
              {cartCount > 0 && (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C86D51] px-1 text-[10px] font-bold tabular-nums text-white">
                  {cartCount}
                </span>
              )}
            </button>

            {mounted && isAuthenticated && user ? (
              <div className="flex items-center gap-2">
                <Link
                  href={ROUTES.USER.PROFILE}
                  className={`flex h-10 items-center gap-2 rounded-full border border-[#E6DFD5] bg-[#FAF8F5] py-1 pl-1.5 pr-3 text-xs font-medium text-[#1E1C1A] transition-colors hover:border-[#1E1C1A]/30 ${focusRing}`}
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#C86D51] text-[11px] font-semibold text-white uppercase">
                    {user.fullName ? user.fullName.charAt(0) : "U"}
                  </span>
                  <span className="hidden sm:inline max-w-[110px] truncate">
                    {user.fullName}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Đăng xuất"
                  className={`flex h-10 w-10 items-center justify-center rounded-full border border-[#E6DFD5] text-[#6E665E] transition-colors hover:bg-[#F2ECE4] hover:text-[#1E1C1A] ${focusRing}`}
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href={ROUTES.AUTH.LOGIN}
                  className={`hidden sm:inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-xs font-medium uppercase tracking-wider text-[#1E1C1A] transition-colors hover:text-[#C86D51] ${focusRing}`}
                >
                  <User className="h-3.5 w-3.5" aria-hidden="true" />
                  Đăng nhập
                </Link>
                <Link
                  href={ROUTES.AUTH.REGISTER}
                  className={`inline-flex h-10 items-center rounded-full bg-[#C86D51] px-4 text-xs font-semibold tracking-wide text-white transition-colors hover:bg-[#B35B40] ${focusRing}`}
                >
                  Đăng ký
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-[#E6DFD5] bg-[#FAF8F5] px-4 py-5 md:hidden">
            <nav
              aria-label="Điều hướng di động"
              className="flex flex-col gap-1 text-sm font-medium text-[#1E1C1A]"
            >
              <Link
                href={ROUTES.HOME}
                onClick={() => setMobileMenuOpen(false)}
                className={`rounded-xl px-3 py-3 transition-colors hover:bg-[#F2ECE4] ${focusRing}`}
              >
                Trang chủ
              </Link>
              <Link
                href="/products"
                onClick={() => setMobileMenuOpen(false)}
                className={`rounded-xl px-3 py-3 transition-colors hover:bg-[#F2ECE4] ${focusRing}`}
              >
                Cửa hàng
              </Link>
              <Link
                href="/products?style=Nordic"
                onClick={() => setMobileMenuOpen(false)}
                className={`rounded-xl px-3 py-3 transition-colors hover:bg-[#F2ECE4] ${focusRing}`}
              >
                Nordic Edit
              </Link>
              <Link
                href="/products?style=Minimalist"
                onClick={() => setMobileMenuOpen(false)}
                className={`rounded-xl px-3 py-3 transition-colors hover:bg-[#F2ECE4] ${focusRing}`}
              >
                Minimalist
              </Link>
              <Link
                href="/products?style=Vintage"
                onClick={() => setMobileMenuOpen(false)}
                className={`rounded-xl px-3 py-3 transition-colors hover:bg-[#F2ECE4] ${focusRing}`}
              >
                Vintage
              </Link>
              {mounted && user?.role === "ADMIN" && (
                <Link
                  href={ROUTES.ADMIN.DASHBOARD}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`rounded-xl px-3 py-3 text-[#C86D51] transition-colors hover:bg-[#F2ECE4] ${focusRing}`}
                >
                  Trang Quản trị
                </Link>
              )}
              {(!mounted || !isAuthenticated) && (
                <Link
                  href={ROUTES.AUTH.LOGIN}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`rounded-xl px-3 py-3 text-[#6E665E] transition-colors hover:bg-[#F2ECE4] hover:text-[#1E1C1A] ${focusRing}`}
                >
                  Đăng nhập
                </Link>
              )}
            </nav>
          </div>
        )}
      </header>

      <CartDrawer isOpen={isOpen} onClose={() => setOpen(false)} />
    </>
  );
}
