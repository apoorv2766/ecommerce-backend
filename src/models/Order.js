import mongoose from 'mongoose';
const { Schema, model } = mongoose;

const itemSchema = new Schema({
  productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity: { type: Number, required: true },
  priceAtPurchase: { type: Number, required: true }
}, { _id: false });

const orderSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  items: { type: [itemSchema], default: [] },
  totalAmount: { type: Number, required: true },
  status: { type: String, enum: ['PENDING_PAYMENT','PAID','SHIPPED','DELIVERED','CANCELLED'], default: 'PENDING_PAYMENT' },
  // used to expire PENDING_PAYMENT if needed
  expiresAt: { type: Date },
}, { timestamps: true });

export default model('Order', orderSchema);
