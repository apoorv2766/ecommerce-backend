import Cart from '../models/Cart.js';
import Product from '../models/Product.js';

export const getCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ userId: req.user._id }).populate('items.productId');
    res.json(cart || { userId: req.user._id, items: [] });
  } catch (err) { next(err); }
};

export const addOrUpdateItem = async (req, res, next) => {
  try {
    const { productId, quantity } = req.body;
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) throw new Error('Cart not found');
    const idx = cart.items.findIndex(i => i.productId.toString() === productId);
    if (idx === -1) cart.items.push({ productId, quantity });
    else cart.items[idx].quantity = quantity;
    await cart.save();
    res.json(cart);
  } catch (err) { next(err); }
};

export const removeItem = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) throw new Error('Cart not found');
    cart.items = cart.items.filter(i => i.productId.toString() !== productId);
    await cart.save();
    res.json(cart);
  } catch (err) { next(err); }
};
