const Order   = require('../models/Order');
const Cart    = require('../models/Cart');
const Customer = require('../models/Customer');
const EcomProduct = require('../models/EcomProduct');

const genOrderId = () => 'ORD-' + Date.now();

exports.placeOrder = async (req, res) => {
  try {
    const { shippingAddress, paymentMethod, couponCode, loyaltyPointsRedeemed = 0, fulfillmentType = 'delivery' } = req.body;
    const cart = await Cart.findOne({ customerId: req.customer._id });
    if (!cart || cart.items.length === 0) return res.status(400).json({ success: false, message: 'Cart is empty' });

    const items = []; let subtotal = 0;
    for (const ci of cart.items) {
      const product = await EcomProduct.findById(ci.productId);
      const variant = product?.variants.find(v => v.sku === ci.variantSku);
      if (!variant || variant.stock < ci.quantity) return res.status(400).json({ success: false, message: `${ci.productName} out of stock` });
      const lineTotal = ci.sellingPrice * ci.quantity;
      const tax = Math.round(lineTotal * 0.18);
      items.push({ productId: ci.productId, variantSku: ci.variantSku, productName: ci.productName, quantity: ci.quantity, unitPrice: ci.sellingPrice, tax, total: lineTotal + tax });
      subtotal += lineTotal;
      variant.stock -= ci.quantity; await product.save();
    }

    const taxTotal = items.reduce((s, i) => s + i.tax, 0);
    const shippingCharge = subtotal >= 999 ? 0 : 49;
    const grandTotal = subtotal + taxTotal + shippingCharge - loyaltyPointsRedeemed - (cart.discountAmount || 0);

    const order = new Order({
      orderId: genOrderId(), customerId: req.customer._id,
      customerName: req.customer.name, customerEmail: req.customer.email, customerPhone: req.customer.phone,
      items, shippingAddress, subtotal, taxTotal, shippingCharge, grandTotal,
      discountTotal: cart.discountAmount || 0,
      payment: { method: paymentMethod, status: paymentMethod === 'cod' ? 'pending' : 'pending' },
      couponCode, loyaltyPointsEarned: Math.floor(grandTotal / 10),
      loyaltyPointsRedeemed, fulfillmentType,
    });
    await order.save();

    // Notify Domain1 analytics about new order
    try {
      const domain1Socket = req.app.locals.domain1Socket;
      domain1Socket?.emit('ecom-activity', {
        type: 'order_placed',
        orderId: order.orderId,
        customer: order.customerName,
        total: order.grandTotal,
        status: order.status,
        createdAt: order.createdAt,
      });
    } catch (err) {
      console.error('Domain1 emit failed:', err.message);
    }

    // Update customer stats
    await Customer.findByIdAndUpdate(req.customer._id, {
      $inc: { totalSpend: grandTotal, totalOrders: 1, loyaltyPoints: order.loyaltyPointsEarned - loyaltyPointsRedeemed },
    });

    // Clear cart
    cart.items = []; cart.couponCode = undefined; cart.discountAmount = 0;
    await cart.save();

    res.status(201).json({ success: true, data: order });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.getMyOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const total = await Order.countDocuments({ customerId: req.customer._id });
    const orders = await Order.find({ customerId: req.customer._id }).sort({ createdAt: -1 }).skip((+page-1)*+limit).limit(+limit);
    res.json({ success: true, data: orders, total });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findOne({ orderId: req.params.orderId, customerId: req.customer._id });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, data: order });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findOne({ orderId: req.params.orderId, customerId: req.customer._id });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (!['placed','confirmed'].includes(order.status)) return res.status(400).json({ success: false, message: 'Cannot cancel order in current state' });
    order.status = 'cancelled';
    await order.save();
    res.json({ success: true, data: order });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.requestReturn = async (req, res) => {
  try {
    const order = await Order.findOne({ orderId: req.params.orderId, customerId: req.customer._id });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.status !== 'delivered') return res.status(400).json({ success: false, message: 'Only delivered orders can be returned' });
    order.status = 'return_requested';
    await order.save();
    res.json({ success: true, data: order });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// Admin: get all orders
exports.getAllOrders = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = status ? { status } : {};
    const total = await Order.countDocuments(filter);
    const orders = await Order.find(filter).sort({ createdAt: -1 }).skip((+page-1)*+limit).limit(+limit);
    res.json({ success: true, data: orders, total });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getAnalytics = async (req, res) => {
  try {
    const total = await Order.countDocuments();
    const stats = await Order.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    const statusCounts = stats.reduce((acc, item) => ({ ...acc, [item._id]: item.count }), {});
    const recentOrders = await Order.find().sort({ createdAt: -1 }).limit(10).select('orderId status customerName grandTotal createdAt');
    const activeUsers = await Customer.countDocuments({ lastLogin: { $gte: new Date(Date.now() - 30 * 60 * 1000) } });
    res.json({ success: true, data: { totalOrders: total, statusCounts, recentOrders, activeUsers } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { status, trackingNumber, carrier } = req.body;
    const order = await Order.findByIdAndUpdate(req.params.id, { status, trackingNumber, carrier }, { new: true });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    try {
      const domain1Socket = req.app.locals.domain1Socket;
      domain1Socket?.emit('ecom-activity', {
        type: 'order_status_updated',
        orderId: order.orderId,
        status: order.status,
        trackingNumber: trackingNumber || null,
      });
    } catch (err) {
      console.error('Domain1 emit failed:', err.message);
    }

    res.json({ success: true, data: order });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};
