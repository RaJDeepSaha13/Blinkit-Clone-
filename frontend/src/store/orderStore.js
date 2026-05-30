import { create } from 'zustand';
import { persist } from 'zustand/middleware';
const useOrderStore = create(
  persist(
    (set, get) => ({
      orders: [],
      setOrders: (orders) => set({ orders }),
      addOrder: (order) => set((state) => ({ 
        orders: [order, ...state.orders] 
      })),
    }),
    { name: 'blinkit-orders' }
  )
);

export default useOrderStore;
