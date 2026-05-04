const mongoose = require('mongoose');

const variantSchema = new mongoose.Schema({
  name: String, sku: { type: String, required: true },
  mrp: Number, sellingPrice: Number, stock: { type: Number, default: 0 },
  attributes: mongoose.Schema.Types.Mixed,
});

const reviewSchema = new mongoose.Schema({
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
  customerName: String, rating: { type: Number, min: 1, max: 5 },
  title: String, body: String, verifiedPurchase: { type: Boolean, default: false },
  isApproved: { type: Boolean, default: true },
}, { timestamps: true });

const ecomProductSchema = new mongoose.Schema({
  posProductId: String,
  name: { type: String, required: true },
  slug: { type: String, unique: true },
  description: String,
  category: { type: String, required: true },
  brand: String,
  tags: [String],
  images: [String],
  variants: [variantSchema],
  stock: { type: Number, default: 0 },
  reviews: [reviewSchema],
  avgRating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  taxRate: { type: Number, default: 18 },
  isPublished: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  metaTitle: String, metaDescription: String,
}, { timestamps: true });

ecomProductSchema.index({ name: 'text', description: 'text', tags: 'text' });
ecomProductSchema.pre('save', function(next) {
  if (!this.slug) this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'');
  if (this.reviews?.length) { this.avgRating = +(this.reviews.reduce((s,r)=>s+r.rating,0)/this.reviews.length).toFixed(1); this.reviewCount = this.reviews.length; }
  next();
});
module.exports = mongoose.model('EcomProduct', ecomProductSchema);
