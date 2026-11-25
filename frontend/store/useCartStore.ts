import { create } from "zustand";

interface CartItem {
  id: number;
  variantId: number;
  productName: string;
  variantName: string;
  price: number;
  quantity: number;
  imageUrl?: string;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  addItem: (item: CartItem) => void;
  updateQuantity: (variantId: number, quantity: number) => void;
  removeItem: (variantId: number) => void;
  clearCart: () => void;
  totalAmount: () => number;
}

export const useCartStore = create<CartState>()((set, get) => ({
  items: [],
  isOpen: false,
  setOpen: (open) => set({ isOpen: open }),
  addItem: (item) => {
    const existing = get().items.find((i) => i.variantId === item.variantId);
    if (existing) {
      set({
        items: get().items.map((i) =>
          i.variantId === item.variantId ? { ...i, quantity: i.quantity + item.quantity } : i
        ),
      });
    } else {
      set({ items: [...get().items, item] });
    }
  },
  updateQuantity: (variantId, quantity) => {
    set({
      items: get().items.map((i) => (i.variantId === variantId ? { ...i, quantity } : i)),
    });
  },
  removeItem: (variantId) => {
    set({ items: get().items.filter((i) => i.variantId !== variantId) });
  },
  clearCart: () => set({ items: [] }),
  totalAmount: () => get().items.reduce((sum, item) => sum + item.price * item.quantity, 0),
}));
