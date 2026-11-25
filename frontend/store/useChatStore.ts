import { create } from "zustand";

interface ChatState {
  isOpen: boolean;
  unreadCount: number;
  setOpen: (open: boolean) => void;
  toggleOpen: () => void;
  setUnreadCount: (count: number) => void;
  incrementUnread: () => void;
  resetUnread: () => void;
}

export const useChatStore = create<ChatState>()((set) => ({
  isOpen: false,
  unreadCount: 0,
  setOpen: (open) => set({ isOpen: open }),
  toggleOpen: () => set((state) => ({ isOpen: !state.isOpen })),
  setUnreadCount: (count) => set({ unreadCount: count }),
  incrementUnread: () => set((state) => ({ unreadCount: state.unreadCount + 1 })),
  resetUnread: () => set({ unreadCount: 0 }),
}));
