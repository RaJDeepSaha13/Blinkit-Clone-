import axios from 'axios';

const emojiSvg = (emoji, bg = 'transparent') => `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100%" height="100%" fill="${encodeURIComponent(bg)}"/><text y="55%" x="50%" dominant-baseline="middle" text-anchor="middle" font-size="60">${emoji}</text></svg>`;

export const categories = [
    { id: 1, name: 'Fruits & Veggies', image: '/images/avocado.jfif', color: '#22c55e', bg: '#052e16' },
    { id: 2, name: 'Dairy & Breakfast', image: '/images/full cream milk.jfif', color: '#3b82f6', bg: '#1e3a5f' },
    { id: 3, name: 'Snacks', image: '/images/classic chips.jfif', color: '#f97316', bg: '#431407' },
    { id: 4, name: 'Beverages', image: '/images/orange juice', color: '#a855f7', bg: '#2e1065' },
    { id: 5, name: 'Bakery', image: '/images/marie biscuit.jfif', color: '#eab308', bg: '#422006' },
    { id: 6, name: 'Frozen Foods', image: emojiSvg('🧊'), color: '#06b6d4', bg: '#083344' },
    { id: 7, name: 'Meat & Fish', image: emojiSvg('🥩'), color: '#ef4444', bg: '#450a0a' },
    { id: 8, name: 'Personal Care', image: emojiSvg('🧴'), color: '#ec4899', bg: '#4a044e' },
    { id: 9, name: 'Pharmacy', image: emojiSvg('💊'), color: '#06b6d4', bg: '#083344' },
    { id: 10, name: 'Pet Care', image: emojiSvg('🐕'), color: '#eab308', bg: '#422006' },
    { id: 11, name: 'Baby Care', image: emojiSvg('🍼'), color: '#3b82f6', bg: '#1e3a5f' },
    { id: 12, name: 'Household Needs', image: emojiSvg('🛋️'), color: '#06b6d4', bg: '#083344' },
    { id: 14, name: 'Cleaning Essentials', image: emojiSvg('🧽'), color: '#eab308', bg: '#422006' },
    { id: 16, name: 'Stationery', image: emojiSvg('📓'), color: '#f97316', bg: '#431407' },
];

// ── Mock Products (REMOVED - Using only Custom Products) ──────────────────────
export const products = []; 

// ── Persistence Helpers ───────────────────────────────────────────────────────
export const getPersistentProducts = () => {
    const local = localStorage.getItem('blinkit_custom_products');
    const deleted = localStorage.getItem('blinkit_deleted_ids');
    const deletedIds = deleted ? new Set(JSON.parse(deleted)) : new Set();
    
    let customProducts = local ? JSON.parse(local) : [];
    if (!Array.isArray(customProducts)) customProducts = [];
    
    return customProducts.filter(p => !deletedIds.has(p.id));
};

export const getOrdersFromStorage = () => {
    const local = localStorage.getItem('blinkit-orders');
    if (!local) return [];
    try {
        const parsed = JSON.parse(local);
        return parsed.state?.orders || [];
    } catch { return []; }
};

// ── API Functions (Mock Mode) ────────────────────────────────────────────────
export const getProducts = async (categoryId = null) => {
    let all = getPersistentProducts();
    if (categoryId) all = all.filter(p => p.categoryId === categoryId);
    return all;
};

export const getCategories = async () => categories;
export const getProductById = async (id) => getPersistentProducts().find(p => p.id == id);
export const saveOrder = async (orderData) => ({ ...orderData, createdAt: new Date().toISOString() });
export const getOrders = async () => getOrdersFromStorage();

export const createProduct = async (p) => {
    const local = localStorage.getItem('blinkit_custom_products');
    const custom = local ? JSON.parse(local) : [];
    const newP = { ...p, id: Date.now() };
    localStorage.setItem('blinkit_custom_products', JSON.stringify([newP, ...custom]));
    return newP;
};

export const updateProduct = async (id, p) => {
    const local = localStorage.getItem('blinkit_custom_products');
    let custom = local ? JSON.parse(local) : [];
    const idx = custom.findIndex(item => item.id == id);
    if (idx !== -1) {
        custom[idx] = { ...custom[idx], ...p };
        localStorage.setItem('blinkit_custom_products', JSON.stringify(custom));
    }
};

export const deleteProduct = async (id) => {
    const deleted = localStorage.getItem('blinkit_deleted_ids');
    const deletedIds = deleted ? JSON.parse(deleted) : [];
    if (!deletedIds.includes(id)) {
        localStorage.setItem('blinkit_deleted_ids', JSON.stringify([...deletedIds, id]));
    }
};

export const searchLocations = async (query) => {
    if (!query) return [];
    const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=5`);
    const data = await response.json();
    return data.map(item => ({ id: item.place_id, title: item.display_name.split(',')[0], address: item.display_name }));
};

export const reverseGeocode = async (lat, lon) => {
    const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`);
    const data = await response.json();
    return { title: data.address.suburb || 'Current Location', address: data.display_name };
};

export const firebaseLogin = async (u) => u;

export default {};