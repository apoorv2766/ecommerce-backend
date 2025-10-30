import express from 'express';
import { listAllOrders, updateOrderStatus } from '../controllers/admin.controller.js';
import { requireAuth } from '../middlewares/auth.js';
const router = express.Router();
router.get('/orders', requireAuth('ADMIN'), listAllOrders);
router.patch('/orders/:id/status', requireAuth('ADMIN'), updateOrderStatus);
export default router;
