const Customer = require('../models/Customer');
const { signToken } = require('../config/jwt');

exports.register = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    if (await Customer.findOne({ $or: [{ email }, { phone }] }))
      return res.status(400).json({ success: false, message: 'Email or phone already registered' });
    const customer = new Customer({ name, email, phone, password, isVerified: true });
    await customer.save();
    const token = signToken({ id: customer._id });
    res.status(201).json({ success: true, token, customer: customer.toSafeObject() });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const customer = await Customer.findOne({ email: email.toLowerCase() });
    if (!customer || !(await customer.comparePassword(password)))
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    customer.lastLogin = new Date(); await customer.save();
    try {
      const domain1Socket = req.app.locals.domain1Socket;
      domain1Socket?.emit('ecom-activity', {
        type: 'customer_login',
        customer: customer.name,
        email: customer.email,
        loginAt: customer.lastLogin,
      });
    } catch (err) {
      console.error('Domain1 emit failed:', err.message);
    }
    const token = signToken({ id: customer._id });
    res.json({ success: true, token, customer: customer.toSafeObject() });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getMe = async (req, res) => res.json({ success: true, customer: req.customer });

exports.updateProfile = async (req, res) => {
  try {
    const { name, phone } = req.body;
    const customer = await Customer.findByIdAndUpdate(req.customer._id, { name, phone }, { new: true }).select('-password');
    res.json({ success: true, customer });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.addAddress = async (req, res) => {
  try {
    const customer = await Customer.findById(req.customer._id);
    if (req.body.isDefault) customer.addresses.forEach(a => a.isDefault = false);
    customer.addresses.push(req.body);
    await customer.save();
    res.json({ success: true, addresses: customer.addresses });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.removeAddress = async (req, res) => {
  try {
    const customer = await Customer.findById(req.customer._id);
    customer.addresses = customer.addresses.filter(a => a._id.toString() !== req.params.addrId);
    await customer.save();
    res.json({ success: true, addresses: customer.addresses });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.toggleWishlist = async (req, res) => {
  try {
    const customer = await Customer.findById(req.customer._id);
    const pid = req.params.productId;
    const idx = customer.wishlist.findIndex(id => id.toString() === pid);
    if (idx >= 0) customer.wishlist.splice(idx, 1);
    else customer.wishlist.push(pid);
    await customer.save();
    res.json({ success: true, wishlist: customer.wishlist, added: idx < 0 });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
