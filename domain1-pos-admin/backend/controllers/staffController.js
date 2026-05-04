const Staff = require('../models/Staff');

exports.getAll = async (req, res) => {
  try {
    const { storeId, role } = req.query;
    const filter = {};
    if (storeId) filter.storeId = storeId;
    if (role) filter.role = role;
    const staff = await Staff.find(filter).select('-password').sort({ name: 1 });
    res.json({ success: true, data: staff });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.create = async (req, res) => {
  try {
    const exists = await Staff.findOne({ email: req.body.email });
    if (exists) return res.status(400).json({ success: false, message: 'Email already registered' });
    const staff = new Staff(req.body);
    await staff.save();
    res.status(201).json({ success: true, data: staff.toSafeObject() });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.update = async (req, res) => {
  try {
    const { password, ...rest } = req.body;
    const staff = await Staff.findByIdAndUpdate(req.params.id, rest, { new: true }).select('-password');
    if (!staff) return res.status(404).json({ success: false, message: 'Staff not found' });
    res.json({ success: true, data: staff });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.toggleActive = async (req, res) => {
  try {
    const staff = await Staff.findById(req.params.id);
    if (!staff) return res.status(404).json({ success: false, message: 'Staff not found' });
    staff.isActive = !staff.isActive;
    await staff.save();
    res.json({ success: true, data: staff.toSafeObject() });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
