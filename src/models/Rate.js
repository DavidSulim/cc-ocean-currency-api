import mongoose from 'mongoose';

const RateSchema = new mongoose.Schema({
  symbol: { type: String, required: true, index: true },     // e.g., USD, EUR, MXN, BTC, ETH
  type: { type: String, enum: ['fiat', 'crypto'], required: true, index: true },
  against: { type: String, default: 'USD' },                 // base currency for value
  value: { type: Number, required: true },                   // how many 'against' per 1 'symbol'? or vice versa.
  source: { type: String, default: 'manual' },
  fetchedAt: { type: Date, default: Date.now }
}, { timestamps: true });

RateSchema.index({ symbol: 1, type: 1 }, { unique: true });

export default mongoose.model('Rate', RateSchema);
