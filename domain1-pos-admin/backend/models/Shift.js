const mongoose = require('mongoose');

const shiftSchema = new mongoose.Schema({
  shiftId: { type: String, required: true, unique: true },
  storeId: String,
  terminalId: String,
  staffId: { type: mongoose.Schema.Types.ObjectId, ref: 'Staff', required: true },
  openedAt: { type: Date, default: Date.now },
  closedAt: Date,
  openingFloat: { type: Number, required: true },
  closingCash: Number,
  expectedCash: Number,
  variance: Number,
  totalSales: { type: Number, default: 0 },
  totalTransactions: { type: Number, default: 0 },
  totalRefunds: { type: Number, default: 0 },
  status: { type: String, enum: ['open', 'closed'], default: 'open' },
  zReportGenerated: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Shift', shiftSchema);
