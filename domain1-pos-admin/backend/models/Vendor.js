const mongoose = require('mongoose');

const vendorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  contactPerson: String,
  email: String,
  phone: String,
  address: {
    street: String, city: String, state: String, pincode: String,
  },
  gstNumber: String,
  categories: [String],
  paymentTerms: String,
  rating: { type: Number, min: 1, max: 5, default: 3 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Vendor', vendorSchema);
