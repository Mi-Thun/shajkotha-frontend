import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * Cart store — persisted to localStorage.
 * Each item: { id, name, price, image, quantity }
 */
const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],

      addItem(product) {
        const items = get().items;
        const existing = items.find((i) => i.id === product.id);
        if (existing) {
          set({
            items: items.map((i) =>
              i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
            ),
          });
        } else {
          set({ items: [...items, { ...product, quantity: 1 }] });
        }
      },

      removeItem(id) {
        set({ items: get().items.filter((i) => i.id !== id) });
      },

      updateQuantity(id, quantity) {
        if (quantity < 1) return;
        set({
          items: get().items.map((i) => (i.id === id ? { ...i, quantity } : i)),
        });
      },

      clearCart() {
        set({ items: [] });
      },

      totalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),

      subtotal: () => get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    }),
    { name: "shajkotha-cart" }
  )
);

export default useCartStore;
