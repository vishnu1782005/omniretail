const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const addressSchema = new mongoose.Schema({
  label: String, name: String, phone: String,
  street: String, city: String, state: String,
  pincode: String, isDefault: { type: Boolean, default: false },
});

const customerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  phone: { type: String, required: true, unique: true },
  password: { type: String },
  googleId: String,
  addresses: [addressSchema],
  loyaltyPoints: { type: Number, default: 0 },
  loyaltyTier: { type: String, enum: ['Bronze','Silver','Gold'], default: 'Bronze' },
  totalSpend: { type: Number, default: 0 },
  totalOrders: { type: Number, default: 0 },
  isVerified: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'EcomProduct' }],
  lastLogin: Date,
}, { timestamps: true });

customerSchema.pre('save', async function(next) {
  if (this.isModified('password') && this.password) this.password = await bcrypt.hash(this.password, 10);
  next();
});
customerSchema.methods.comparePassword = function(p) { return bcrypt.compare(p, this.password); };
customerSchema.methods.toSafeObject = function() { const o = this.toObject(); delete o.password; return o; };

module.exports = mongoose.model('Customer', customerSchema);
