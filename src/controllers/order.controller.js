import { createOrderFromCart, payForOrder } from '../services/order.service.js';
import Order from '../models/Order.js';

export const checkout = async (req, res, next) => {
  try {
    const order = await createOrderFromCart(req.user._id);
    res.status(201).json(order);
  } catch (err) { next(err); }
};

export const pay = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await payForOrder(req.user._id, id);
    res.json({ message: 'Payment successful', order: result.order, payment: result.payment });
  } catch (err) { next(err); }
};

export const listOrders = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page || 1));
    const limit = Math.max(1, parseInt(req.query.limit || 20));
    const total = await Order.countDocuments({ userId: req.user._id });
    const items = await Order.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit).limit(limit);
    res.json({ page, limit, total, items });
  } catch (err) { next(err); }
};

export const getOrder = async (req, res, next) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, userId: req.user._id });
    if (!order) return res.status(404).json({ message: 'Not found' });
    res.json(order);
  } catch (err) { next(err); }
};
