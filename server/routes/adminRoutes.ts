import { Router } from 'express';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';
import {
  getAnalytics,
  getAdminProducts,
  createProduct,
  updateProduct,
  bulkUpdatePrices,
  deleteProduct,
  updateCategory,
  getAllOrders,
  adminUpdateOrderStatus,
  getEnquiries,
  updateEnquiryStatus,
  uploadMedia,
  updateStoreSettings,
} from '../controllers/adminController.js';

const router = Router();

router.use(authMiddleware, adminMiddleware);

router.get('/analytics', getAnalytics);
router.get('/products', getAdminProducts);
router.post('/products', createProduct);
router.patch('/products/bulk-price', bulkUpdatePrices);
router.put('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);

router.put('/categories/:key', updateCategory);

router.get('/orders', getAllOrders);
router.put('/orders/:orderId/status', adminUpdateOrderStatus);

router.get('/enquiries', getEnquiries);
router.put('/enquiries/:id', updateEnquiryStatus);

router.post('/upload', uploadMedia);
router.put('/settings', updateStoreSettings);

export default router;
