import mongoose from 'mongoose';
const { Schema, model } = mongoose;

const productSchema = new Schema({
  name: { type: String, required: true, index: true },
  description: String,
  price: { type: Number, required: true },
  availableStock: { type: Number, required: true, default: 0 }, // available to sell
  reservedStock: { type: Number, required: true, default: 0 }   // temporarily reserved during checkout
}, { timestamps: true });

export default model('Product', productSchema);
