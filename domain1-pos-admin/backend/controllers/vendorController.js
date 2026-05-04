const Vendor = require('../models/Vendor');
const PurchaseOrder = require('../models/PurchaseOrder');

exports.getAll = async (req, res) => {
  try {
    const vendors = await Vendor.find({ isActive: true }).sort({ name: 1 });
    res.json({ success: true, data: vendors });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.create = async (req, res) => {
  try {
    const vendor = new Vendor(req.body);
    await vendor.save();
    res.status(201).json({ success: true, data: vendor });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.update = async (req, res) => {
  try {
    const vendor = await Vendor.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor not found' });
    res.json({ success: true, data: vendor });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.getPOs = async (req, res) => {
  try {
    const pos = await PurchaseOrder.find({ vendorId: req.params.id }).sort({ createdAt: -1 });
    res.json({ success: true, data: pos });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.createPO = async (req, res) => {
  try {
    const poNumber = 'PO-' + Date.now();
    const po = new PurchaseOrder({ ...req.body, poNumber, createdBy: req.staff._id });
    po.totalValue = po.lineItems.reduce((s, i) => s + i.totalCost, 0);
    po.grandTotal = po.totalValue + (po.taxAmount || 0);
    await po.save();
    res.status(201).json({ success: true, data: po });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.getAllPOs = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = status ? { status } : {};
    const pos = await PurchaseOrder.find(filter)
      .populate('vendorId', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit).limit(Number(limit));
    res.json({ success: true, data: pos });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.receivePO = async (req, res) => {
  try {
    const { items } = req.body;
    const po = await PurchaseOrder.findById(req.params.id);
    if (!po) return res.status(404).json({ success: false, message: 'PO not found' });
    for (const item of items) {
      po.lineItems.forEach(li => {
        if (li.variantSku === item.variantSku) li.receivedQty = item.receivedQty;
      });
      await Product.updateOne({ 'variants.sku': item.variantSku }, { $inc: { 'variants.$.stock': item.receivedQty } });
    }
    po.status = 'received'; po.receivedDate = new Date();
    await po.save();
    res.json({ success: true, data: po });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
