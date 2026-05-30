import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useAddressStore = create(
  persist(
    (set) => ({
      addresses: [],
      addAddress: (address) => set((state) => ({ 
        addresses: [{ ...address, id: Date.now() }, ...state.addresses] 
      })),
      removeAddress: (id) => set((state) => ({ 
        addresses: state.addresses.filter(a => a.id !== id) 
      })),
      updateAddress: (address) => set((state) => ({
        addresses: state.addresses.map(a => a.id === address.id ? address : a)
      })),
    }),
    { name: 'blinkit-addresses' }
  )
);

export default useAddressStore;
