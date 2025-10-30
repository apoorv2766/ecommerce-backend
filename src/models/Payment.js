import mongoose from 'mongoose';
const { Schema, model } = mongoose;

const paymentSchema = new Schema({
  orderId: { type: Schema.Types.ObjectId, ref: 'Order', required: true },
  transactionId: { type: String, required: true },
  amount: { type: Number, required: true },
  status: { type: String, enum: ['SUCCESS','FAILED'], required: true }
}, { timestamps: true });

export default model('Payment', paymentSchema);
