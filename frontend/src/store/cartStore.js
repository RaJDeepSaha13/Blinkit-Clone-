import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      isCartOpen: false,
      selectedAddress: { 
        id: 1, 
        type: 'Home', 
        icon: '🏠', 
        address: 'F 12 Kolkata Police Abasan, HC Block, Sector 3, Bidhannagar, Kolkata - 700106' 
      },

      setCartOpen: (isOpen) => set({ isCartOpen: isOpen }),
      setSelectedAddress: (address) => set({ selectedAddress: address }),

      addItem: (product) => {
        const items = get().items;
        const existing = items.find((i) => i.id === product.id);
        if (existing) {
          set({ items: items.map((i) => i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i) });
        } else {
          set({ items: [...items, { ...product, quantity: 1 }] });
        }
      },

      decreaseItem: (productId) => {
        const items = get().items;
        const existing = items.find((i) => i.id === productId);
        if (existing && existing.quantity > 1) {
          set({ items: items.map((i) => i.id === productId ? { ...i, quantity: i.quantity - 1 } : i) });
        } else {
          set({ items: items.filter((i) => i.id !== productId) });
        }
      },

      removeItem: (productId) => {
        set({ items: get().items.filter((i) => i.id !== productId) });
      },

      clearCart: () => set({ items: [] }),

      getQty: (productId) => {
        const item = get().items.find((i) => i.id === productId);
        return item ? item.quantity : 0;
      },

      totalItems: () => get().items.reduce((s, i) => s + i.quantity, 0),
      totalPrice: () => get().items.reduce((s, i) => s + i.price * i.quantity, 0),
    }),
    { name: 'blinkit-cart' }
  )
);

export default useCartStore;