const { verifyToken } = require('../config/jwt');
const Customer = require('../models/Customer');

const protect = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ success: false, message: 'Not authenticated' });
    const decoded = verifyToken(token);
    const customer = await Customer.findById(decoded.id).select('-password');
    if (!customer || !customer.isActive) return res.status(401).json({ success: false, message: 'Invalid account' });
    req.customer = customer;
    next();
  } catch { res.status(401).json({ success: false, message: 'Token invalid' }); }
};

const optionalAuth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (token) { const decoded = verifyToken(token); req.customer = await Customer.findById(decoded.id).select('-password'); }
  } catch {}
  next();
};

module.exports = { protect, optionalAuth };
