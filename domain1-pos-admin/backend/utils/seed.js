require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Product = require('../models/Product');
const Staff = require('../models/Staff');
const Vendor = require('../models/Vendor');
const Promotion = require('../models/Promotion');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/pos_admin_db';

const products = [
  { name: 'Earbuds Pro X1', category: 'Electronics', brand: 'SoundMax', hsnCode: '85183000', taxRate: 18, publishedToPOS: true, publishedToEcom: true, status: 'active',
    variants: [{ name: 'Black', sku: 'EBP-X1-BLK', barcode: '8901001000001', costPrice: 980, mrp: 2499, sellingPrice: 2499, stock: 42 }, { name: 'White', sku: 'EBP-X1-WHT', barcode: '8901001000002', costPrice: 980, mrp: 2499, sellingPrice: 2499, stock: 18 }] },
  { name: 'Cotton T-Shirt', category: 'Apparel', brand: 'ComfortWear', hsnCode: '61091000', taxRate: 5, publishedToPOS: true, publishedToEcom: true, status: 'active',
    variants: [{ name: 'M/White', sku: 'TSH-CTN-M-W', barcode: '8901001000003', costPrice: 350, mrp: 999, sellingPrice: 999, stock: 60 }, { name: 'L/Blue', sku: 'TSH-CTN-L-B', barcode: '8901001000004', costPrice: 350, mrp: 999, sellingPrice: 999, stock: 40 }] },
  { name: 'Running Shoes', category: 'Footwear', brand: 'SpeedStep', hsnCode: '64041900', taxRate: 18, publishedToPOS: true, publishedToEcom: true, status: 'active',
    variants: [{ name: 'Size 42/Green', sku: 'RSH-42-GRN', barcode: '8901001000005', costPrice: 1400, mrp: 3499, sellingPrice: 3499, stock: 15 }] },
  { name: 'Wireless Charger', category: 'Electronics', brand: 'ChargeFast', hsnCode: '85044090', taxRate: 18, publishedToPOS: true, publishedToEcom: true, status: 'active',
    variants: [{ name: '15W White', sku: 'WCH-15W-WHT', barcode: '8901001000006', costPrice: 480, mrp: 1299, sellingPrice: 1299, stock: 30 }] },
  { name: 'Yoga Mat', category: 'Sports', brand: 'ZenFlex', hsnCode: '39269099', taxRate: 18, publishedToPOS: true, publishedToEcom: true, status: 'active',
    variants: [{ name: 'Blue 6mm', sku: 'YGM-6MM-BLU', barcode: '8901001000007', costPrice: 580, mrp: 1499, sellingPrice: 1499, stock: 25 }] },
  { name: 'Phone Case', category: 'Accessories', brand: 'ClearShield', hsnCode: '39269099', taxRate: 18, publishedToPOS: true, publishedToEcom: true, status: 'active',
    variants: [{ name: 'iPhone 15 Clear', sku: 'PCS-CLR-15', barcode: '8901001000008', costPrice: 80, mrp: 299, sellingPrice: 299, stock: 80 }] },
  { name: 'Water Bottle 1L', category: 'Sports', brand: 'HydraFlow', hsnCode: '39239000', taxRate: 18, publishedToPOS: true, publishedToEcom: true, status: 'active',
    variants: [{ name: 'Blue', sku: 'WBT-1L-BLU', barcode: '8901001000009', costPrice: 200, mrp: 599, sellingPrice: 599, stock: 50 }] },
  { name: 'USB-C Cable 2m', category: 'Electronics', brand: 'LinkFast', hsnCode: '85444290', taxRate: 18, publishedToPOS: true, publishedToEcom: true, status: 'active',
    variants: [{ name: 'Black 2m', sku: 'USBC-2M-BLK', barcode: '8901001000010', costPrice: 120, mrp: 499, sellingPrice: 499, stock: 5 }] },
];

const vendors = [
  { name: 'SoundMax Electronics', contactPerson: 'Raj Kumar', email: 'raj@soundmax.in', phone: '9840100001', gstNumber: '33AABCS1234F1Z5', categories: ['Electronics'], paymentTerms: 'Net 30', rating: 4 },
  { name: 'ComfortWear Textiles', contactPerson: 'Priya Singh', email: 'priya@comfortwear.in', phone: '9840100002', gstNumber: '33AABCW1234F1Z5', categories: ['Apparel'], paymentTerms: 'Net 15', rating: 5 },
  { name: 'SpeedStep Footwear', contactPerson: 'Arun Nair', email: 'arun@speedstep.in', phone: '9840100003', gstNumber: '33AABCF1234F1Z5', categories: ['Footwear'], paymentTerms: 'Net 30', rating: 4 },
];

const promotions = [
  { name: 'SUMMER20 - Season Sale', code: 'SUMMER20', type: 'percentage', discountValue: 20, minOrderAmount: 500, maxDiscount: 1000, applicableChannels: ['pos', 'ecom'], startDate: new Date('2026-03-01'), endDate: new Date('2026-04-30'), isActive: true },
  { name: 'FLAT500 - Electronics', code: 'FLAT500', type: 'fixed', discountValue: 500, minOrderAmount: 2000, applicableChannels: ['pos', 'ecom'], startDate: new Date('2026-03-01'), endDate: new Date('2026-03-31'), isActive: true },
  { name: 'FIRST15 - New Customer', code: 'FIRST15', type: 'percentage', discountValue: 15, minOrderAmount: 300, maxDiscount: 500, applicableChannels: ['ecom'], startDate: new Date('2026-01-01'), endDate: new Date('2026-12-31'), isActive: true },
];

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');

  await Promise.all([Product.deleteMany({}), Staff.deleteMany({}), Vendor.deleteMany({}), Promotion.deleteMany({})]);
  console.log('Cleared existing data');

  await Product.insertMany(products);
  console.log('Products seeded');

  await Vendor.insertMany(vendors);
  console.log('Vendors seeded');

  await Promotion.insertMany(promotions);
  console.log('Promotions seeded');

  const staffData = [
    { name: 'Super Admin', email: 'admin@retailos.com', password: 'Admin@123', role: 'super_admin', isActive: true },
    { name: 'Priya Sundaram', email: 'priya@retailos.com', password: 'Staff@123', role: 'cashier', isActive: true },
    { name: 'Rajan Kumar', email: 'rajan@retailos.com', password: 'Staff@123', role: 'store_manager', isActive: true },
    { name: 'Divya Nair', email: 'divya@retailos.com', password: 'Staff@123', role: 'warehouse_staff', isActive: true },
  ];
  for (const s of staffData) { const st = new Staff(s); await st.save(); }
  console.log('Staff seeded');

  console.log('\n✅ Seed complete!');
  console.log('Login: admin@retailos.com / Admin@123');
  mongoose.disconnect();
}

seed().catch(err => { console.error(err); mongoose.disconnect(); });
