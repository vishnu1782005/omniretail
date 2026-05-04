const Staff = require('../models/Staff');
const { signToken } = require('../config/jwt');

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, message: 'Email and password required' });

    const staff = await Staff.findOne({ email: email.toLowerCase() });
    if (!staff || !(await staff.comparePassword(password)))
      return res.status(401).json({ success: false, message: 'Invalid credentials' });

    if (!staff.isActive)
      return res.status(403).json({ success: false, message: 'Account deactivated' });

    staff.lastLogin = new Date();
    await staff.save();

    const token = signToken({ id: staff._id, role: staff.role });

    res.json({
      success: true,
      token,
      staff: staff.toSafeObject(),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getMe = async (req, res) => {
  res.json({ success: true, staff: req.staff });
};

exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const staff = await Staff.findById(req.staff._id);
    if (!(await staff.comparePassword(currentPassword)))
      return res.status(400).json({ success: false, message: 'Current password incorrect' });

    staff.password = newPassword;
    await staff.save();
    res.json({ success: true, message: 'Password changed successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
