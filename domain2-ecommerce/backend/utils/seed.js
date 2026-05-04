require('dotenv').config();
const mongoose = require('mongoose');
const EcomProduct = require('../models/EcomProduct');
const Customer    = require('../models/Customer');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ecommerce_db';

const products = [
  { name:'Earbuds Pro X1', slug:'earbuds-pro-x1', category:'Electronics', brand:'SoundMax', description:'Premium wireless earbuds with Active Noise Cancellation, 30-hour battery, and IPX5 water resistance.', tags:['wireless','earbuds','anc','bluetooth'], isFeatured:true, avgRating:4.4, reviewCount:189,
    variants:[{name:'Black',sku:'EBP-X1-BLK',mrp:2499,sellingPrice:2499,stock:42},{name:'White',sku:'EBP-X1-WHT',mrp:2499,sellingPrice:2499,stock:18}],
    reviews:[{customerName:'Rahul M',rating:5,title:'Excellent ANC',body:'Best earbuds I have used. ANC works great.',verifiedPurchase:true,isApproved:true},{customerName:'Sneha K',rating:4,title:'Good value',body:'Sound quality is great for the price.',verifiedPurchase:true,isApproved:true}] },
  { name:'Cotton T-Shirt', slug:'cotton-t-shirt', category:'Apparel', brand:'ComfortWear', description:'100% organic cotton premium fit t-shirt. Breathable and comfortable for all-day wear.', tags:['cotton','t-shirt','casual','organic'], isFeatured:true, avgRating:4.2, reviewCount:84,
    variants:[{name:'M/White',sku:'TSH-CTN-M-W',mrp:999,sellingPrice:999,stock:60},{name:'L/Blue',sku:'TSH-CTN-L-B',mrp:999,sellingPrice:999,stock:40},{name:'XL/Black',sku:'TSH-CTN-XL-BK',mrp:999,sellingPrice:999,stock:30}] },
  { name:'Running Shoes',  slug:'running-shoes', category:'Footwear', brand:'SpeedStep', description:'Lightweight performance running shoes with responsive cushioning and breathable mesh upper.', tags:['running','shoes','sports','performance'], isFeatured:true, avgRating:4.6, reviewCount:312,
    variants:[{name:'Size 40',sku:'RSH-40-GRN',mrp:3499,sellingPrice:2999,stock:10},{name:'Size 41',sku:'RSH-41-GRN',mrp:3499,sellingPrice:2999,stock:12},{name:'Size 42',sku:'RSH-42-GRN',mrp:3499,sellingPrice:2999,stock:15},{name:'Size 43',sku:'RSH-43-GRN',mrp:3499,sellingPrice:2999,stock:8}] },
  { name:'Wireless Charger', slug:'wireless-charger', category:'Electronics', brand:'ChargeFast', description:'15W fast wireless Qi charger compatible with all Qi-enabled devices.', tags:['wireless','charger','fast-charge','qi'], avgRating:4.1, reviewCount:96,
    variants:[{name:'15W White',sku:'WCH-15W-WHT',mrp:1299,sellingPrice:1099,stock:30},{name:'30W Black',sku:'WCH-30W-BLK',mrp:1799,sellingPrice:1499,stock:20}] },
  { name:'Yoga Mat', slug:'yoga-mat', category:'Sports', brand:'ZenFlex', description:'6mm thick premium TPE yoga mat with alignment marks and non-slip surface.', tags:['yoga','fitness','mat','exercise'], isFeatured:true, avgRating:4.7, reviewCount:214,
    variants:[{name:'Blue 6mm',sku:'YGM-6MM-BLU',mrp:1499,sellingPrice:1299,stock:25},{name:'Purple 6mm',sku:'YGM-6MM-PUR',mrp:1499,sellingPrice:1299,stock:20}] },
  { name:'Phone Case', slug:'phone-case', category:'Accessories', brand:'ClearShield', description:'Ultra-thin transparent hard case with military-grade drop protection.', tags:['phone case','transparent','protection','iphone'], avgRating:3.8, reviewCount:54,
    variants:[{name:'iPhone 15',sku:'PCS-CLR-15',mrp:299,sellingPrice:249,stock:80},{name:'Samsung S24',sku:'PCS-CLR-S24',mrp:299,sellingPrice:249,stock:60}] },
  { name:'Water Bottle 1L', slug:'water-bottle-1l', category:'Sports', brand:'HydraFlow', description:'BPA-free stainless steel insulated water bottle, keeps cold 24hrs / hot 12hrs.', tags:['water bottle','insulated','bpa-free','sports'], avgRating:4.5, reviewCount:128,
    variants:[{name:'Blue 1L',sku:'WBT-1L-BLU',mrp:599,sellingPrice:499,stock:50},{name:'Black 1L',sku:'WBT-1L-BLK',mrp:599,sellingPrice:499,stock:40}] },
  { name:'Sunglasses UV400', slug:'sunglasses-uv400', category:'Accessories', brand:'ShadePro', description:'Polarized UV400 sunglasses with lightweight TR90 frame and anti-glare lenses.', tags:['sunglasses','polarized','uv400','summer'], isFeatured:true, avgRating:4.4, reviewCount:72,
    variants:[{name:'Black',sku:'SGL-UV4-BLK',mrp:2199,sellingPrice:1799,stock:15},{name:'Gold',sku:'SGL-UV4-GLD',mrp:2199,sellingPrice:1799,stock:10}] },
  { name:'Chino Pants', slug:'chino-pants', category:'Apparel', brand:'ClassicFit', description:'Slim-fit stretch chino pants in premium cotton-elastane blend. Office to weekend ready.', tags:['chino','pants','slim-fit','office'], avgRating:4.1, reviewCount:45,
    variants:[{name:'Khaki 30',sku:'CHP-KHK-30',mrp:1599,sellingPrice:1399,stock:22},{name:'Navy 32',sku:'CHP-NVY-32',mrp:1599,sellingPrice:1399,stock:18}] },
  { name:'Desk Lamp LED', slug:'desk-lamp-led', category:'Electronics', brand:'BrightDesk', description:'5-level dimmable LED desk lamp with USB charging port and eye-care technology.', tags:['desk lamp','led','dimmable','office'], avgRating:4.5, reviewCount:88,
    variants:[{name:'White',sku:'DLP-LED-WHT',mrp:1899,sellingPrice:1599,stock:6}] },
  { name:'Tote Bag Canvas', slug:'tote-bag-canvas', category:'Accessories', brand:'UrbanCarry', description:'Heavy-duty canvas tote bag with inner zip pocket. Ideal for grocery, gym, or daily use.', tags:['tote','bag','canvas','eco'], avgRating:4.3, reviewCount:67,
    variants:[{name:'Natural',sku:'TBG-CNV-NTL',mrp:799,sellingPrice:699,stock:34},{name:'Black',sku:'TBG-CNV-BLK',mrp:799,sellingPrice:699,stock:28}] },
  { name:'USB-C Cable 2m', slug:'usb-c-cable-2m', category:'Electronics', brand:'LinkFast', description:'Braided nylon USB-C to USB-C cable, 65W PD fast charging, 2 metre length.', tags:['usb-c','cable','fast-charge','braided'], avgRating:4.0, reviewCount:43,
    variants:[{name:'Black 2m',sku:'USBC-2M-BLK',mrp:499,sellingPrice:399,stock:5}] },
];

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');
  await Promise.all([EcomProduct.deleteMany({}), Customer.deleteMany({})]);
  await EcomProduct.insertMany(products);
  console.log('Products seeded:', products.length);
  const customers = [
    { name:'Priya Anand', email:'priya@example.com', phone:'9840123456', password:'Customer@123', loyaltyPoints:1840, loyaltyTier:'Gold', totalSpend:18400, totalOrders:12, isVerified:true },
    { name:'Rajan Kumar',  email:'rajan@example.com', phone:'9442134567', password:'Customer@123', loyaltyPoints:1284, loyaltyTier:'Silver', totalSpend:12840, totalOrders:8, isVerified:true },
    { name:'Meena Sharma', email:'meena@example.com', phone:'8042456789', password:'Customer@123', loyaltyPoints:840, loyaltyTier:'Bronze', totalSpend:8400, totalOrders:6, isVerified:true },
  ];
  for (const c of customers) { const cust = new Customer(c); await cust.save(); }
  console.log('Customers seeded');
  console.log('\n✅ Seed complete!');
  console.log('Login: priya@example.com / Customer@123');
  mongoose.disconnect();
}
seed().catch(err => { console.error(err); mongoose.disconnect(); });
