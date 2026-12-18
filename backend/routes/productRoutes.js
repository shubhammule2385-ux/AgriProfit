import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  createProduct,
  deleteProduct,
  getMyProducts,
  getProductById,
  updateProduct,
} from '../controllers/productController.js';

const router = Router();

// All product routes require JWT authentication
router.use(protect);

router.post('/', createProduct);
router.get('/my-products', getMyProducts);
router.get('/:id', getProductById);
router.put('/:id', updateProduct);
router.delete('/:id', deleteProduct);

export default router;
