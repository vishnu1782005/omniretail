const mongoose = require('mongoose');
const orderSchema = new mongoose.Schema({
  orderId: { type: String, required: true, unique: true },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer' },
  customerName: String, customerEmail: String, customerPhone: String,
  items: [{
    productId: mongoose.Schema.Types.ObjectId, variantSku: String,
    productName: String, quantity: Number, unitPrice: Number,
    discount: { type: Number, default: 0 }, tax: Number, total: Number,
  }],
  shippingAddress: { name: String, phone: String, street: String, city: String, state: String, pincode: String },
  subtotal: Number, discountTotal: { type: Number, default: 0 },
  shippingCharge: { type: Number, default: 0 },
  taxTotal: Number, grandTotal: Number,
  payment: { method: String, status: { type: String, enum: ['pending','paid','failed','refunded'], default: 'pending' }, gatewayOrderId: String, gatewayPaymentId: String, paidAt: Date },
  couponCode: String,
  loyaltyPointsEarned: { type: Number, default: 0 },
  loyaltyPointsRedeemed: { type: Number, default: 0 },
  fulfillmentType: { type: String, enum: ['delivery','bopis'], default: 'delivery' },
  storePickupId: String,
  status: { type: String, enum: ['placed','confirmed','processing','shipped','out_for_delivery','delivered','cancelled','return_requested','returned'], default: 'placed' },
  trackingNumber: String, carrier: String, trackingUrl: String,
  estimatedDelivery: Date, deliveredAt: Date,
  notes: String,
}, { timestamps: true });
module.exports = mongoose.model('Order', orderSchema);
