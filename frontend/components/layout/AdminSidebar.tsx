"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingBag,
  TicketPercent,
  MessageSquare,
  ArrowLeft,
  Menu,
  X,
} from "lucide-react";
import { ROUTES } from "@/constants/routes";

const NAV_ITEMS = [
  {
    href: ROUTES.ADMIN.DASHBOARD,
    label: "Tổng quan",
    exact: true,
    icon: LayoutDashboard,
  },
  {
    href: ROUTES.ADMIN.PRODUCTS,
    label: "Sản phẩm & Biến thể",
    exact: false,
    icon: Package,
  },
  {
    href: ROUTES.ADMIN.CATEGORIES,
    label: "Danh mục",
    exact: false,
    icon: FolderTree,
  },
  {
    href: ROUTES.ADMIN.ORDERS,
    label: "Đơn hàng",
    exact: false,
    icon: ShoppingBag,
  },
  {
    href: "/admin/coupons",
    label: "Mã giảm giá",
    exact: false,
    icon: TicketPercent,
  },
  {
    href: "/admin/chat",
    label: "CSKH Realtime",
    exact: false,
    icon: MessageSquare,
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const focusRing =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C86D51]";

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav
      aria-label="Điều hướng quản trị"
      className="mt-6 flex flex-1 flex-col gap-1.5 text-sm"
    >
      {NAV_ITEMS.map((item) => {
        const isActive = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 transition-[background-color,color] duration-200 ${focusRing} ${
              isActive
                ? "bg-[#C86D51] font-semibold text-white shadow-sm"
                : "text-[#DFD7CC] hover:bg-white/10 hover:text-[#FAF8F5]"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        );
      })}

      <Link
        href={ROUTES.HOME}
        onClick={onNavigate}
        className={`mt-auto flex items-center gap-2 rounded-xl border border-white/10 px-3.5 py-2.5 text-xs font-medium text-[#DFD7CC] transition-colors hover:bg-white/10 hover:text-[#FAF8F5] ${focusRing}`}
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Quay về cửa hàng
      </Link>
    </nav>
  );

  return (
    <>
      {/* Mobile Topbar */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-[#E6DFD5] bg-[#FAF8F5]/90 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="flex items-baseline gap-1.5">
          <span
            translate="no"
            className="font-serif text-xl font-semibold text-[#1E1C1A]"
          >
            Sunset Studio
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#C86D51]">
            Admin
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Mở menu quản trị"
          aria-expanded={mobileOpen}
          className={`flex h-11 w-11 items-center justify-center rounded-xl border border-[#E6DFD5] bg-[#F2ECE4] text-[#1E1C1A] transition-colors hover:bg-[#E6DFD5] ${focusRing}`}
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 min-h-screen flex-col border-r border-[#2E2B28] bg-[#1E1C1A] p-5 text-[#FAF8F5]">
        <div className="border-b border-white/10 pb-4">
          <div className="flex items-baseline gap-1.5">
            <span
              translate="no"
              className="font-serif text-2xl font-semibold tracking-tight text-[#FAF8F5]"
            >
              Sunset Studio
            </span>
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[#C86D51]"
            />
          </div>
          <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A8A096]">
            Atelier Admin
          </p>
        </div>
        {renderNavLinks()}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu quản trị"
          className="fixed inset-0 z-50 flex lg:hidden overscroll-contain"
        >
          <div
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-[#1E1C1A]/50 backdrop-blur-sm"
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-[#1E1C1A] p-5 text-[#FAF8F5] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <span
                  translate="no"
                  className="font-serif text-xl font-semibold text-[#FAF8F5]"
                >
                  Sunset Studio
                </span>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C86D51]">
                  Atelier Admin
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Đóng menu quản trị"
                className={`flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 text-[#DFD7CC] hover:bg-white/10 ${focusRing}`}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            {renderNavLinks(() => setMobileOpen(false))}
          </aside>
        </div>
      )}
    </>
  );
}
