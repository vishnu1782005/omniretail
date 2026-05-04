const Product = require('../models/Product');
const axios = require('axios');

exports.getLowStock = async (req, res) => {
  try {
    const threshold = parseInt(req.query.threshold) || 10;
    const products = await Product.find({ 'variants.stock': { $lte: threshold }, status: 'active' });
    res.json({ success: true, data: products });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.adjustStock = async (req, res) => {
  try {
    const { productId, variantSku, adjustment, reason } = req.body;
    const product = await Product.findOneAndUpdate(
      { _id: productId, 'variants.sku': variantSku },
      { $inc: { 'variants.$.stock': adjustment } },
      { new: true }
    );
    if (!product) return res.status(404).json({ success: false, message: 'Product/variant not found' });
    const io = req.app.locals.io;
    const variant = product.variants.find(v => v.sku === variantSku);
    io.emit('stock-adjusted', { productId, variantSku, newStock: variant.stock });
    // Sync with e-commerce
    try {
      await axios.put('http://localhost:5002/api/products/stock', { name: product.name, stock: variant.stock });
    } catch (syncErr) {
      console.error('Sync error:', syncErr.message);
    }
    res.json({ success: true, data: product, message: `Stock adjusted by ${adjustment}` });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.transferStock = async (req, res) => {
  try {
    const { productId, variantSku, fromLocation, toLocation, quantity } = req.body;
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    const variant = product.variants.find(v => v.sku === variantSku);
    if (!variant) return res.status(404).json({ success: false, message: 'Variant not found' });
    if (variant.stock < quantity) return res.status(400).json({ success: false, message: 'Insufficient stock' });
    variant.stock -= quantity;
    await product.save();
    res.json({ success: true, message: `${quantity} units transferred from ${fromLocation} to ${toLocation}`, data: product });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getStockSummary = async (req, res) => {
  try {
    const summary = await Product.aggregate([
      { $match: { status: 'active' } },
      { $unwind: '$variants' },
      { $group: { _id: '$category', totalStock: { $sum: '$variants.stock' }, totalValue: { $sum: { $multiply: ['$variants.stock', '$variants.costPrice'] } }, skuCount: { $sum: 1 } } }
    ]);
    res.json({ success: true, data: summary });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
