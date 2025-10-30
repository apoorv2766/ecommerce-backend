import express from 'express';
import { checkout, pay, listOrders, getOrder } from '../controllers/order.controller.js';
import { requireAuth } from '../middlewares/auth.js';
import validate from '../middlewares/validate.js';
import { checkoutSchema, paySchema } from '../validators/order.schema.js';

const router = express.Router();
router.post('/checkout', requireAuth('USER'), validate(checkoutSchema), checkout);
router.post('/:id/pay', requireAuth('USER'), validate(paySchema), pay);
router.get('/', requireAuth('USER'), listOrders);
router.get('/:id', requireAuth('USER'), getOrder);
export default router;
