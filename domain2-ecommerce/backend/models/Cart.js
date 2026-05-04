const mongoose = require('mongoose');
const cartSchema = new mongoose.Schema({
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
  sessionId: String,
  items: [{
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'EcomProduct' },
    variantSku: String, productName: String, image: String,
    sellingPrice: Number, mrp: Number, quantity: { type: Number, default: 1 },
  }],
  couponCode: String, discountAmount: { type: Number, default: 0 },
  expiresAt: { type: Date, default: () => new Date(Date.now() + 7*24*60*60*1000) },
}, { timestamps: true });
cartSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
module.exports = mongoose.model('Cart', cartSchema);
