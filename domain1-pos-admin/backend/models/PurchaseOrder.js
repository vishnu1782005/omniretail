const mongoose = require('mongoose');

const poLineSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  productName: String,
  variantSku: String,
  orderedQty: Number,
  receivedQty: { type: Number, default: 0 },
  unitCost: Number,
  totalCost: Number,
});

const purchaseOrderSchema = new mongoose.Schema({
  poNumber: { type: String, required: true, unique: true },
  vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' },
  vendorName: String,
  storeId: String,
  lineItems: [poLineSchema],
  totalValue: Number,
  taxAmount: { type: Number, default: 0 },
  grandTotal: Number,
  orderDate: { type: Date, default: Date.now },
  expectedDate: Date,
  receivedDate: Date,
  status: { type: String, enum: ['draft', 'pending', 'approved', 'received', 'partial', 'cancelled'], default: 'pending' },
  notes: String,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Staff' },
}, { timestamps: true });

module.exports = mongoose.model('PurchaseOrder', purchaseOrderSchema);
