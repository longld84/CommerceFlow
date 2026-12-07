"use client";

import { Suspense, useEffect } from "react";
import { useRouter } from "next/navigation";
import AdminSidebar from "@/components/layout/AdminSidebar";
import { ToastContainer } from "@/components/ui/ToastContainer";
import { useAuth } from "@/hooks/useAuth";
import { ROUTES } from "@/constants/routes";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { user, loading, isAuthenticated } = useAuth();

  const isAdmin =
    Boolean(user?.role) && user?.role.replace(/^ROLE_/, "").toUpperCase() === "ADMIN";

  useEffect(() => {
    if (loading) return;
    if (!isAuthenticated || !user) {
      router.replace(ROUTES.AUTH.LOGIN);
      return;
    }
    if (!isAdmin) {
      router.replace(ROUTES.HOME);
    }
  }, [loading, isAuthenticated, user, isAdmin, router]);

  const isReady = !loading && isAuthenticated && isAdmin;

  return (
    <div className="relative min-h-screen flex flex-col lg:flex-row bg-[#FAF8F5] text-[#1E1C1A]">
      <Suspense
        fallback={
          <aside className="hidden lg:block w-64 bg-[#1E1C1A] shrink-0 min-h-screen" />
        }
      >
        <AdminSidebar />
      </Suspense>
      <main className="relative flex-1 p-4 sm:p-6 md:p-8 overflow-x-hidden">
        <ToastContainer />
        <div className={isReady ? "" : "invisible pointer-events-none"}>
          <Suspense
            fallback={
              <div className="p-8 text-sm text-[#6E665E]">Đang tải…</div>
            }
          >
            {children}
          </Suspense>
        </div>
        {!isReady && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#FAF8F5] text-sm text-[#6E665E]">
            Đang kiểm tra quyền quản trị…
          </div>
        )}
      </main>
    </div>
  );
}
