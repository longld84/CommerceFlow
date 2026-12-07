"use client";

import { AlertCircle, CheckCircle2, X } from "lucide-react";
import { useToastStore } from "@/store/useToastStore";

export function ToastContainer() {
  const { toasts, dismiss } = useToastStore();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Thông báo hệ thống"
      className="pointer-events-none fixed right-4 top-4 z-[100] flex w-full max-w-sm flex-col gap-2.5 sm:right-6 sm:top-6"
    >
      {toasts.map((toast) => {
        const isSuccess = toast.type === "success";
        return (
          <div
            key={toast.id}
            role={isSuccess ? "status" : "alert"}
            className={`pointer-events-auto flex items-start gap-3 rounded-2xl border p-4 shadow-lg backdrop-blur-md transition-all ${
              isSuccess
                ? "border-[#4A5D4E]/30 bg-[#FAF8F5]/95 text-[#1E1C1A]"
                : "border-[#993D26]/35 bg-[#FEF2F2]/95 text-[#7F1D1D]"
            }`}
          >
            <span
              className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                isSuccess
                  ? "bg-[#4A5D4E]/15 text-[#4A5D4E]"
                  : "bg-[#993D26]/15 text-[#993D26]"
              }`}
            >
              {isSuccess ? (
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <AlertCircle className="h-4 w-4" aria-hidden="true" />
              )}
            </span>

            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold leading-5">{toast.title}</p>
              {toast.description && (
                <p
                  className={`mt-0.5 text-xs leading-relaxed break-words ${
                    isSuccess ? "text-[#6E665E]" : "text-[#991B1B]"
                  }`}
                >
                  {toast.description}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Đóng thông báo"
              className={`shrink-0 rounded-lg p-1 transition-colors ${
                isSuccess
                  ? "text-[#6E665E] hover:bg-[#E6DFD5]/60 hover:text-[#1E1C1A]"
                  : "text-[#991B1B]/70 hover:bg-[#FECACA]/60 hover:text-[#7F1D1D]"
              }`}
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

