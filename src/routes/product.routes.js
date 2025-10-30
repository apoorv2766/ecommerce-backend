import express from 'express';
import { createProduct, updateProduct, deleteProduct, listProducts } from '../controllers/product.controller.js';
import { requireAuth } from '../middlewares/auth.js';
import validate from '../middlewares/validate.js';
import { createProductSchema, updateProductSchema } from '../validators/product.schema.js';

const router = express.Router();
router.post('/', requireAuth('USER'), validate(createProductSchema), createProduct);
router.put('/:id', requireAuth('USER'), validate(updateProductSchema), updateProduct);
router.delete('/:id', requireAuth('USER'), deleteProduct);
router.get('/', listProducts);
export default router;
