"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/constants/routes";
import { useAuthStore } from "@/store/useAuthStore";
import { authService } from "@/services/auth.service";

export default function Header() {
  const router = useRouter();
  const { user, isAuthenticated, refreshToken, clearAuth } = useAuthStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogout = async () => {
    try {
      await authService.logout(refreshToken || undefined);
    } catch {
      // Ignore error on logout call
    } finally {
      clearAuth();
      router.push(ROUTES.HOME);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-white/95 backdrop-blur">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6">
        <Link href={ROUTES.HOME} className="text-xl font-bold tracking-tight text-zinc-900">
          CommerceFlow
        </Link>
        <nav className="flex items-center gap-6 text-sm font-medium">
          <Link href={ROUTES.HOME} className="hover:text-zinc-600 transition-colors">
            Trang chủ
          </Link>
          <Link href={ROUTES.SHOP} className="hover:text-zinc-600 transition-colors">
            Cửa hàng
          </Link>
          {mounted && user?.role === "ADMIN" && (
            <Link
              href={ROUTES.ADMIN.DASHBOARD}
              className="text-xs font-semibold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full hover:bg-amber-100"
            >
              Trang Quản trị
            </Link>
          )}
        </nav>
        <div className="flex items-center gap-4">
          {mounted && isAuthenticated && user ? (
            <div className="flex items-center gap-3">
              <Link
                href={ROUTES.USER.PROFILE}
                className="text-sm font-medium text-zinc-800 hover:text-zinc-950 flex items-center gap-1.5"
              >
                <span className="h-7 w-7 rounded-full bg-zinc-200 flex items-center justify-center text-xs font-bold text-zinc-700 uppercase">
                  {user.fullName ? user.fullName.charAt(0) : "U"}
                </span>
                <span className="hidden sm:inline">{user.fullName}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 transition"
              >
                Đăng xuất
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Link
                href={ROUTES.AUTH.LOGIN}
                className="text-sm font-medium text-zinc-700 hover:text-zinc-950"
              >
                Đăng nhập
              </Link>
              <Link
                href={ROUTES.AUTH.REGISTER}
                className="rounded-full bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800 transition"
              >
                Đăng ký
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
