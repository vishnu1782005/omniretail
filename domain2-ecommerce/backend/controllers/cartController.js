const Cart = require('../models/Cart');
const EcomProduct = require('../models/EcomProduct');

const getOrCreate = async (customerId, sessionId) => {
  let cart = await Cart.findOne(customerId ? { customerId } : { sessionId });
  if (!cart) cart = new Cart(customerId ? { customerId } : { sessionId });
  return cart;
};

exports.getCart = async (req, res) => {
  try {
    const cart = await getOrCreate(req.customer?._id, req.headers['x-session-id']);
    res.json({ success: true, data: cart });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.addItem = async (req, res) => {
  try {
    const { productId, variantSku, quantity = 1 } = req.body;
    const product = await EcomProduct.findById(productId);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    const variant = product.variants.find(v => v.sku === variantSku);
    if (!variant) return res.status(404).json({ success: false, message: 'Variant not found' });
    if (variant.stock < quantity) return res.status(400).json({ success: false, message: 'Insufficient stock' });

    const cart = await getOrCreate(req.customer?._id, req.headers['x-session-id']);
    const idx = cart.items.findIndex(i => i.variantSku === variantSku);
    if (idx >= 0) cart.items[idx].quantity += quantity;
    else cart.items.push({ productId, variantSku, productName: product.name, sellingPrice: variant.sellingPrice, mrp: variant.mrp, quantity });
    await cart.save();
    res.json({ success: true, data: cart });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.updateItem = async (req, res) => {
  try {
    const { variantSku, quantity } = req.body;
    const cart = await getOrCreate(req.customer?._id, req.headers['x-session-id']);
    if (quantity <= 0) cart.items = cart.items.filter(i => i.variantSku !== variantSku);
    else { const item = cart.items.find(i => i.variantSku === variantSku); if (item) item.quantity = quantity; }
    await cart.save();
    res.json({ success: true, data: cart });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.removeItem = async (req, res) => {
  try {
    const cart = await getOrCreate(req.customer?._id, req.headers['x-session-id']);
    cart.items = cart.items.filter(i => i.variantSku !== req.params.sku);
    await cart.save();
    res.json({ success: true, data: cart });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.clearCart = async (req, res) => {
  try {
    const cart = await getOrCreate(req.customer?._id, req.headers['x-session-id']);
    cart.items = []; cart.couponCode = undefined; cart.discountAmount = 0;
    await cart.save();
    res.json({ success: true, data: cart });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
