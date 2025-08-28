import mongoose from 'mongoose';

const ConversionSchema = new mongoose.Schema({
  from: { type: String, required: true, index: true },
  to: { type: String, required: true, index: true },
  amount: { type: Number, required: true },
  rate: { type: Number, required: true },
  result: { type: Number, required: true },
}, { timestamps: { createdAt: true, updatedAt: false } });

ConversionSchema.index({ createdAt: 1 });

export default mongoose.model('Conversion', ConversionSchema);
