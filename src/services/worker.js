import Job from '../models/Job.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';


let running = false;

export async function startWorker(intervalMs = 5000) {
  if (running) return;
  running = true;
  console.log('Worker started...');
  async function loop() {
    try {
      // process 1 job at a time for demo
      const job = await Job.findOneAndUpdate({ status: 'PENDING' }, { status: 'PROCESSING' }, { sort: { createdAt: 1 }, new: true });
      if (job) {
        try {
          if (job.type === 'SEND_ORDER_CONFIRMATION') {
            // simulate sending email
            console.log('Sending order confirmation for', job.payload.orderId);
            // mark done
            job.status = 'DONE';
            await job.save();
          } else {
            job.status = 'FAILED';
            job.error = 'Unknown job type';
            await job.save();
          }
        } catch (err) {
          job.status = 'FAILED';
          job.error = err.message;
          await job.save();
        }
      }

      // expire old orders (PENDING_PAYMENT with expiresAt < now)
      const now = new Date();
      const expired = await Order.find({ status: 'PENDING_PAYMENT', expiresAt: { $lte: now } });
      for (const o of expired) {
        // rollback reserved stock
        for (const it of o.items) {
          await Product.findByIdAndUpdate(it.productId, {
            $inc: { reservedStock: -it.quantity }
          });
        }
        o.status = 'CANCELLED';
        await o.save();
        console.log(`Order ${o._id} expired and cancelled`);
      }
    } catch (err) {
      console.error('Worker error', err);
    } finally {
      setTimeout(loop, intervalMs);
    }
  }
  loop();
}
