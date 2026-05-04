const { verifyToken } = require('../config/jwt');
const Staff = require('../models/Staff');

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer '))
      return res.status(401).json({ success: false, message: 'No token provided' });

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);
    const staff = await Staff.findById(decoded.id).select('-password');
    if (!staff || !staff.isActive)
      return res.status(401).json({ success: false, message: 'Invalid or inactive account' });

    req.staff = staff;
    next();
  } catch (err) {
    res.status(401).json({ success: false, message: 'Token invalid or expired' });
  }
};

const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.staff.role))
    return res.status(403).json({ success: false, message: 'Access denied: insufficient role' });
  next();
};

module.exports = { protect, requireRole };
