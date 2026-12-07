import { create } from "zustand";

export type ToastType = "success" | "error";

export interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
}

interface ToastState {
  toasts: ToastItem[];
  showToast: (toast: Omit<ToastItem, "id">, durationMs?: number) => void;
  success: (title: string, description?: string) => void;
  error: (title: string, description?: string) => void;
  dismiss: (id: string) => void;
}

const DEFAULT_SUCCESS_MS = 4500;
const DEFAULT_ERROR_MS = 6500;

export const useToastStore = create<ToastState>()((set, get) => ({
  toasts: [],
  showToast: (toast, durationMs) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    set((state) => ({
      toasts: [...state.toasts, { ...toast, id }],
    }));

    const timeout =
      durationMs ?? (toast.type === "error" ? DEFAULT_ERROR_MS : DEFAULT_SUCCESS_MS);
    if (timeout > 0) {
      setTimeout(() => {
        get().dismiss(id);
      }, timeout);
    }
  },
  success: (title, description) => {
    get().showToast({ type: "success", title, description });
  },
  error: (title, description) => {
    get().showToast({ type: "error", title, description });
  },
  dismiss: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },
}));

