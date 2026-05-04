const mongoose = require('mongoose');

const lineItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  variantSku: String,
  productName: String,
  quantity: Number,
  unitPrice: Number,
  discount: { type: Number, default: 0 },
  tax: Number,
  total: Number,
});

const paymentSchema = new mongoose.Schema({
  method: { type: String, enum: ['cash', 'upi', 'card', 'wallet', 'split'] },
  amount: Number,
  reference: String,
});

const transactionSchema = new mongoose.Schema({
  transactionId: { type: String, required: true, unique: true },
  storeId: String,
  terminalId: String,
  shiftId: { type: mongoose.Schema.Types.ObjectId, ref: 'Shift' },
  staffId: { type: mongoose.Schema.Types.ObjectId, ref: 'Staff' },
  customerId: String,
  customerName: String,
  lineItems: [lineItemSchema],
  subtotal: Number,
  discountTotal: { type: Number, default: 0 },
  taxTotal: Number,
  grandTotal: Number,
  payments: [paymentSchema],
  couponCode: String,
  loyaltyPointsEarned: { type: Number, default: 0 },
  loyaltyPointsRedeemed: { type: Number, default: 0 },
  type: { type: String, enum: ['sale', 'refund', 'exchange'], default: 'sale' },
  refundFor: String,
  notes: String,
  status: { type: String, enum: ['completed', 'voided', 'held'], default: 'completed' },
}, { timestamps: true });

module.exports = mongoose.model('Transaction', transactionSchema);
