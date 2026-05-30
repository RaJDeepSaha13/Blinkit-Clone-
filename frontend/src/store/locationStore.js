import { create } from 'zustand';

const useLocationStore = create((set) => ({
  location: { address: 'Detecting location...', lat: null, lon: null },
  setLocation: (loc) => set({ location: loc }),
  detectLocation: () => {
    // Mock location detection
    set({ location: { address: 'Kolkata Police Abasan, HC Block, Sector 3, Salt Lake', lat: 22.5726, lon: 88.3639 } });
  }
}));

export default useLocationStore;
