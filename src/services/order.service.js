import mongoose from 'mongoose';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Payment from '../models/Payment.js';
import { createJob } from './job.service.js';

export async function createOrderFromCart(userId) {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const cart = await Cart.findOne({ userId }).session(session);
    if (!cart || cart.items.length === 0) {
      throw Object.assign(new Error('Cart empty'), { status: 400 });
    }
    // fetch products and check stock
    const productIds = cart.items.map(i => i.productId);
    const products = await Product.find({ _id: { $in: productIds } }).session(session);
    // map productId -> product doc
    const map = new Map(products.map(p => [p._id.toString(), p]));
    let total = 0;
    const orderItems = [];

    for (const it of cart.items) {
      const prod = map.get(it.productId.toString());
      if (!prod) throw Object.assign(new Error(`Product ${it.productId} not found`), { status: 400 });
      if (prod.availableStock - prod.reservedStock < it.quantity) {
        throw Object.assign(new Error(`Insufficient stock for ${prod.name}`), { status: 400 });
      }
      // reserve stock
      prod.reservedStock += it.quantity;
      await prod.save({ session });
      total += prod.price * it.quantity;
      orderItems.push({ productId: prod._id, quantity: it.quantity, priceAtPurchase: prod.price });
    }

    // create order with PENDING_PAYMENT, expiresAt 15 minutes from now
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
    const order = await Order.create([{
      userId,
      items: orderItems,
      totalAmount: total,
      status: 'PENDING_PAYMENT',
      expiresAt
    }], { session });
    // clear user's cart
    cart.items = [];
    await cart.save({ session });

    await session.commitTransaction();
    session.endSession();

    return order[0];
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
}

export async function payForOrder(userId, orderId, transactionId = null) {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const order = await Order.findOne({ _id: orderId, userId }).session(session);
    if (!order) throw Object.assign(new Error('Order not found'), { status: 404 });
    if (order.status !== 'PENDING_PAYMENT') throw Object.assign(new Error('Order not pending payment'), { status: 400 });

    // fetch products
    const productIds = order.items.map(i => i.productId);
    const products = await Product.find({ _id: { $in: productIds } }).session(session);
    const map = new Map(products.map(p => [p._id.toString(), p]));

    // decrement reservedStock and availableStock
    for (const it of order.items) {
      const prod = map.get(it.productId.toString());
      if (!prod) throw Object.assign(new Error('Product missing during payment'), { status: 400 });
      if (prod.reservedStock < it.quantity) throw Object.assign(new Error('Reserved stock mismatch'), { status: 500 });
      prod.reservedStock -= it.quantity;
      prod.availableStock -= it.quantity;
      if (prod.availableStock < 0) throw Object.assign(new Error('Insufficient available stock during finalize'), { status: 500 });
      await prod.save({ session });
    }

    // mark order paid
    order.status = 'PAID';
    await order.save({ session });

    // record payment
    const payment = await Payment.create([{
      orderId: order._id,
      transactionId: transactionId || `txn_${Date.now()}`,
      amount: order.totalAmount,
      status: 'SUCCESS'
    }], { session });

    await session.commitTransaction();
    session.endSession();

    // enqueue async job (not in transaction: job persisted separately)
    await createJob('SEND_ORDER_CONFIRMATION', { orderId: order._id, userId: order.userId });

    return { order, payment: payment[0] };
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
}
