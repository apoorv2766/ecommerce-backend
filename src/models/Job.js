import mongoose from 'mongoose';
const { Schema, model } = mongoose;

const jobSchema = new Schema({
  type: { type: String, required: true },
  payload: { type: Schema.Types.Mixed, default: {} },
  status: { type: String, enum: ['PENDING','PROCESSING','DONE','FAILED'], default: 'PENDING' },
  error: String
}, { timestamps: true });

export default model('Job', jobSchema);
