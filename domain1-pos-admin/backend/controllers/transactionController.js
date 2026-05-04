const Transaction = require('../models/Transaction');
const Product = require('../models/Product');
const Shift = require('../models/Shift');
const { v4: uuidv4 } = require('crypto');

const genTxnId = () => 'TXN-' + Date.now();

exports.createTransaction = async (req, res) => {
  try {
    const { shiftId, lineItems, payments, customerId, customerName, couponCode, loyaltyPointsRedeemed, type = 'sale' } = req.body;

    // Deduct stock for each line item
    for (const item of lineItems) {
      await Product.updateOne(
        { 'variants.sku': item.variantSku },
        { $inc: { 'variants.$.stock': -(item.quantity) } }
      );
    }

    const subtotal = lineItems.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
    const discountTotal = lineItems.reduce((s, i) => s + (i.discount || 0), 0);
    const taxTotal = lineItems.reduce((s, i) => s + i.tax, 0);
    const grandTotal = subtotal - discountTotal + taxTotal - (loyaltyPointsRedeemed || 0);

    const txn = new Transaction({
      transactionId: genTxnId(),
      storeId: req.body.storeId,
      terminalId: req.body.terminalId,
      shiftId,
      staffId: req.staff._id,
      customerId,
      customerName,
      lineItems,
      subtotal,
      discountTotal,
      taxTotal,
      grandTotal,
      payments,
      couponCode,
      loyaltyPointsEarned: Math.floor(grandTotal / 10),
      loyaltyPointsRedeemed: loyaltyPointsRedeemed || 0,
      type,
    });

    await txn.save();

    // Update shift totals
    if (shiftId) {
      await Shift.findByIdAndUpdate(shiftId, {
        $inc: { totalSales: grandTotal, totalTransactions: 1 },
      });
    }

    res.status(201).json({ success: true, data: txn });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

exports.getTransactions = async (req, res) => {
  try {
    const { storeId, staffId, from, to, type, page = 1, limit = 30 } = req.query;
    const filter = {};
    if (storeId) filter.storeId = storeId;
    if (staffId) filter.staffId = staffId;
    if (type) filter.type = type;
    if (from || to) {
      filter.createdAt = {};
      if (from) filter.createdAt.$gte = new Date(from);
      if (to) filter.createdAt.$lte = new Date(to);
    }
    const total = await Transaction.countDocuments(filter);
    const txns = await Transaction.find(filter)
      .populate('staffId', 'name role')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit).limit(Number(limit));

    res.json({ success: true, data: txns, total });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getDashboardStats = async (req, res) => {
  try {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);

    const [todayStats, weekStats] = await Promise.all([
      Transaction.aggregate([
        { $match: { createdAt: { $gte: today, $lt: tomorrow }, status: 'completed', type: 'sale' } },
        { $group: { _id: null, totalRevenue: { $sum: '$grandTotal' }, totalTransactions: { $sum: 1 }, totalItems: { $sum: { $sum: '$lineItems.quantity' } } } },
      ]),
      Transaction.aggregate([
        { $match: { createdAt: { $gte: new Date(Date.now() - 7 * 86400000) }, status: 'completed', type: 'sale' } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            revenue: { $sum: '$grandTotal' },
            transactions: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    res.json({ success: true, data: { today: todayStats[0] || {}, weekChart: weekStats } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
