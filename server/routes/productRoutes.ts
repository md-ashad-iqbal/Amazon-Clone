import { Router } from 'express';
import {
  getProducts,
  getProductById,
  getCategories,
  getBrands,
  getColors,
  getSuggestions,
  getRelatedProducts,
} from '../controllers/productController.js';

const router = Router();

router.get('/', getProducts);
router.get('/categories', getCategories);
router.get('/brands', getBrands);
router.get('/colors', getColors);
router.get('/suggestions', getSuggestions);
router.get('/:id', getProductById);
router.get('/:id/related', getRelatedProducts);

export default router;
