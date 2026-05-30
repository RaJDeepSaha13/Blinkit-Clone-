import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Product from './models/Product.js';
import Category from './models/Category.js';
import connectDB from './utils/db.js';

dotenv.config();

connectDB();

const categories = [
    { id: 1, name: 'Fruits & Veggies', image: '/images/avocado.jfif', color: '#22c55e', bg: '#052e16' },
    { id: 2, name: 'Dairy & Breakfast', image: 'https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=270/layout-items/2022-07/Dairy-Bread-Eggs_Gid17.png', color: '#3b82f6', bg: '#1e3a5f' },
    { id: 3, name: 'Snacks', image: 'https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=270/layout-items/2022-07/Snacks-Munchies_Gid5.png', color: '#f97316', bg: '#431407' },
    { id: 4, name: 'Beverages', image: 'https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=270/layout-items/2022-07/Cold-Drinks-Juices_Gid7.png', color: '#a855f7', bg: '#2e1065' },
    { id: 5, name: 'Bakery', image: 'https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=270/layout-items/2022-07/Bakery-Biscuits_Gid18.png', color: '#eab308', bg: '#422006' },
    { id: 6, name: 'Frozen Foods', image: 'https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=270/layout-items/2022-07/Frozen-Food-Ice-Creams_Gid13.png', color: '#06b6d4', bg: '#083344' },
    { id: 7, name: 'Meat & Fish', image: 'https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=270/layout-items/2022-07/Chicken-Meat-Fish_Gid12.png', color: '#ef4444', bg: '#450a0a' },
    { id: 8, name: 'Personal Care', image: 'https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=270/layout-items/2022-07/Personal-Care_Gid11.png', color: '#ec4899', bg: '#4a044e' },
    { id: 9, name: 'Pharmacy', image: 'https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=270/layout-items/2022-07/pharmacy-1_Gid512.png', color: '#06b6d4', bg: '#083344' },
    { id: 10, name: 'Pet Care', image: 'https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=270/layout-items/2022-07/Pet-Care_Gid21.png', color: '#eab308', bg: '#422006' },
    { id: 11, name: 'Baby Care', image: 'https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=270/layout-items/2022-07/Baby-Care_Gid10.png', color: '#3b82f6', bg: '#1e3a5f' },
    { id: 12, name: 'Household Needs', image: 'https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=270/layout-items/2022-07/Household-Needs_Gid16.png', color: '#06b6d4', bg: '#083344' },
    { id: 13, name: 'Cleaning Essentials', image: 'https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=270/layout-items/2022-07/Home-Care_Gid15.png', color: '#eab308', bg: '#422006' },
    { id: 14, name: 'Stationery', image: 'https://cdn.grofers.com/cdn-cgi/image/f=auto,fit=scale-down,q=70,metadata=none,w=270/layout-items/2022-07/Stationery_Gid20.png', color: '#f97316', bg: '#431407' },
];

const products = [
    { name: 'Fresh Bananas', category: 'Fruits & Veggies', categoryId: 1, price: 40, originalPrice: 55, weight: '6 pcs', rating: 4.5, reviews: 1234, image: '/images/banana.jfif', discount: 27, description: 'Farm-fresh bananas rich in potassium and natural energy.', stock: 50 },
    { name: 'Red Apples', category: 'Fruits & Veggies', categoryId: 1, price: 99, originalPrice: 120, weight: '500g', rating: 4.7, reviews: 892, image: '/images/apple.jfif', discount: 17, description: 'Crisp and juicy red apples sourced from Himachal Pradesh orchards.', stock: 30 },
    { name: 'Alphonso Mangoes', category: 'Fruits & Veggies', categoryId: 1, price: 250, originalPrice: 300, weight: '6 pcs', rating: 4.9, reviews: 3102, image: '/images/mango.jpg', discount: 16, description: 'Premium Alphonso mangoes, handpicked and naturally ripened.', stock: 0 },
    { name: 'Nagpur Oranges', category: 'Fruits & Veggies', categoryId: 1, price: 80, originalPrice: 100, weight: '1 kg', rating: 4.6, reviews: 1450, image: '/images/orange.jfif', discount: 20, description: 'Juicy and sweet Nagpur oranges packed with Vitamin C.', stock: 45 },
    { name: 'Fresh Avocado', category: 'Fruits & Veggies', categoryId: 1, price: 150, originalPrice: 200, weight: '1 pc', rating: 4.4, reviews: 450, image: '/images/avocado.jfif', discount: 25, description: 'Creamy Hass avocados, perfect for toast, salads, or smoothies.', stock: 12 },
    { name: 'Full Cream Milk', category: 'Dairy & Breakfast', categoryId: 2, price: 28, originalPrice: 30, weight: '500ml', rating: 4.8, reviews: 5678, image: 'https://cdn.grofers.com/app/images/products/full_screen/pro_1.jpg', discount: 7, description: 'Pasteurized and homogenized full cream milk.', stock: 200 },
    { name: 'Fresh Paneer', category: 'Dairy & Breakfast', categoryId: 2, price: 89, originalPrice: 100, weight: '200g', rating: 4.6, reviews: 3421, image: 'https://cdn.grofers.com/app/images/products/full_screen/pro_333.jpg', discount: 11, description: 'Soft and fresh cottage cheese.', stock: 0 },
    { name: 'Classic Chips', category: 'Snacks', categoryId: 3, price: 20, originalPrice: 20, weight: '52g', rating: 4.4, reviews: 8921, image: 'https://cdn.grofers.com/app/images/products/full_screen/pro_108.jpg', discount: 0, description: 'Classic salted potato chips.', stock: 300 },
    { name: 'Coca-Cola', category: 'Beverages', categoryId: 4, price: 45, originalPrice: 45, weight: '750ml', rating: 4.5, reviews: 12345, image: 'https://cdn.grofers.com/app/images/products/full_screen/pro_231.jpg', discount: 0, description: 'Refreshing cold drink.', stock: 500 },
    { name: 'Whole Wheat Bread', category: 'Bakery', categoryId: 5, price: 45, originalPrice: 50, weight: '400g', rating: 4.4, reviews: 7654, image: 'https://cdn.grofers.com/app/images/products/full_screen/pro_17.jpg', discount: 10, description: 'Healthy whole wheat bread.', stock: 120 },
];

const importData = async () => {
    try {
        await Product.deleteMany();
        await Category.deleteMany();

        await Category.insertMany(categories);
        await Product.insertMany(products);

        console.log('Data Imported!');
        process.exit();
    } catch (error) {
        console.error(`${error}`);
        process.exit(1);
    }
};

importData();
