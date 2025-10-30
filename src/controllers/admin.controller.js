import Order from '../models/Order.js';

export const listAllOrders = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page || 1));
    const limit = Math.max(1, parseInt(req.query.limit || 20));
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    const total = await Order.countDocuments(filter);
    const items = await Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);
    res.json({ page, limit, total, items });
  } catch (err) { next(err); }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    if (!['SHIPPED','DELIVERED','CANCELLED'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const order = await Order.findById(id);
    if (!order) return res.status(404).json({ message: 'Not found' });

    order.status = status;
    await order.save();
    res.json(order);
  } catch (err) { next(err); }
};
