import express from 'express';
import { getCart, addOrUpdateItem, removeItem } from '../controllers/cart.controller.js';
import { requireAuth } from '../middlewares/auth.js';
import validate from '../middlewares/validate.js';
import { addCartItemSchema, removeCartItemSchema } from '../validators/cart.schema.js';

const router = express.Router();
router.get('/', requireAuth('USER'), getCart);
router.post('/items', requireAuth('USER'), validate(addCartItemSchema), addOrUpdateItem);
router.delete('/items/:productId', requireAuth('USER'), validate(removeCartItemSchema), removeItem);
export default router;
