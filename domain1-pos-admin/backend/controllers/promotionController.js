const Promotion = require('../models/Promotion');

exports.getAll = async (req, res) => {
  try {
    const { active, channel } = req.query;
    const filter = {};
    if (active === 'true') { filter.isActive = true; filter.endDate = { $gte: new Date() }; }
    if (channel) filter.applicableChannels = channel;
    const promos = await Promotion.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, data: promos });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.create = async (req, res) => {
  try {
    const promo = new Promotion({ ...req.body, createdBy: req.staff._id });
    await promo.save();
    res.status(201).json({ success: true, data: promo });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.toggle = async (req, res) => {
  try {
    const promo = await Promotion.findById(req.params.id);
    if (!promo) return res.status(404).json({ success: false, message: 'Promotion not found' });
    promo.isActive = !promo.isActive;
    await promo.save();
    res.json({ success: true, data: promo });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.validate = async (req, res) => {
  try {
    const { code, cartTotal, channel } = req.body;
    const promo = await Promotion.findOne({
      code: code.toUpperCase(), isActive: true,
      startDate: { $lte: new Date() }, endDate: { $gte: new Date() },
      applicableChannels: channel || 'pos',
    });
    if (!promo) return res.status(404).json({ success: false, message: 'Invalid or expired coupon' });
    if (promo.usageLimit && promo.usedCount >= promo.usageLimit)
      return res.status(400).json({ success: false, message: 'Coupon usage limit reached' });
    if (cartTotal < promo.minOrderAmount)
      return res.status(400).json({ success: false, message: `Minimum order ₹${promo.minOrderAmount} required` });

    let discountAmount = 0;
    if (promo.type === 'percentage') discountAmount = Math.min((cartTotal * promo.discountValue) / 100, promo.maxDiscount || Infinity);
    else if (promo.type === 'fixed') discountAmount = Math.min(promo.discountValue, cartTotal);

    res.json({ success: true, data: { promo, discountAmount: Math.round(discountAmount) } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
