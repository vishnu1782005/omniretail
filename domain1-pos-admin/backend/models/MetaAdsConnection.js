const mongoose = require('mongoose');

const metaAdsConnectionSchema = new mongoose.Schema({
  accessToken: { type: String, required: true },
  userId: String,
  userName: String,
  adAccountId: String,
  adAccountName: String,
  currency: String,
  timezone: String,
  tokenExpiresAt: Date,
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('MetaAdsConnection', metaAdsConnectionSchema);
