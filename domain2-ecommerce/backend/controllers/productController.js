const EcomProduct = require('../models/EcomProduct');

exports.getAll = async (req, res) => {
  try {
    const { q, category, brand, minPrice, maxPrice, sort = '-createdAt', page = 1, limit = 24, featured } = req.query;
    const filter = { isPublished: true };
    if (category) filter.category = category;
    if (brand) filter.brand = brand;
    if (featured === 'true') filter.isFeatured = true;
    if (q) filter.$text = { $search: q };
    if (minPrice || maxPrice) { filter['variants.sellingPrice'] = {}; if (minPrice) filter['variants.sellingPrice'].$gte = +minPrice; if (maxPrice) filter['variants.sellingPrice'].$lte = +maxPrice; }
    const sortMap = { '-createdAt': { createdAt: -1 }, price_asc: { 'variants.0.sellingPrice': 1 }, price_desc: { 'variants.0.sellingPrice': -1 }, rating: { avgRating: -1 } };
    const total = await EcomProduct.countDocuments(filter);
    const products = await EcomProduct.find(filter).sort(sortMap[sort] || { createdAt: -1 }).skip((+page-1)*+limit).limit(+limit);
    res.json({ success: true, data: products, total, page: +page, pages: Math.ceil(total/+limit) });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getOne = async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const query = mongoose.isValidObjectId(req.params.slug)
      ? { $or: [{ slug: req.params.slug }, { _id: req.params.slug }] }
      : { slug: req.params.slug };
    const product = await EcomProduct.findOne(query);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, data: product });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.addReview = async (req, res) => {
  try {
    const { rating, title, body } = req.body;
    const product = await EcomProduct.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    const existing = product.reviews.find(r => r.customerId?.toString() === req.customer._id.toString());
    if (existing) return res.status(400).json({ success: false, message: 'You have already reviewed this product' });
    product.reviews.push({ customerId: req.customer._id, customerName: req.customer.name, rating, title, body, verifiedPurchase: true });
    await product.save();
    res.json({ success: true, data: product });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.getFeatured = async (req, res) => {
  try {
    const products = await EcomProduct.find({ isPublished: true, isFeatured: true }).limit(8);
    res.json({ success: true, data: products });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getCategories = async (req, res) => {
  try {
    const cats = await EcomProduct.distinct('category', { isPublished: true });
    res.json({ success: true, data: cats });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.updateStock = async (req, res) => {
  try {
    const { name, stock } = req.body;
    const product = await EcomProduct.findOne({ name });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    product.stock = stock;
    await product.save();
    const io = req.app.locals.io;
    io.emit('stock-updated', { productId: product._id, stock });
    res.json({ success: true, data: product });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
