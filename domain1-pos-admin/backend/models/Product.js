const mongoose = require('mongoose');

const variantSchema = new mongoose.Schema({
  name: String,
  sku: { type: String, required: true, unique: true },
  barcode: String,
  costPrice: { type: Number, required: true },
  mrp: { type: Number, required: true },
  sellingPrice: Number,
  stock: { type: Number, default: 0 },
  reservedStock: { type: Number, default: 0 },
  attributes: mongoose.Schema.Types.Mixed,
});

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: String,
  category: { type: String, required: true },
  brand: String,
  hsnCode: String,
  taxRate: { type: Number, default: 18 },
  variants: [variantSchema],
  images: [String],
  publishedToPOS: { type: Boolean, default: true },
  publishedToEcom: { type: Boolean, default: false },
  status: { type: String, enum: ['active', 'inactive', 'draft'], default: 'active' },
  tags: [String],
}, { timestamps: true });

productSchema.index({ name: 'text', 'variants.sku': 'text', 'variants.barcode': 'text' });

module.exports = mongoose.model('Product', productSchema);
