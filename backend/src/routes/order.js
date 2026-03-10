import express from 'express';
import { placeOrder, getMyOrders, getBranchOrders, updateOrderStatus, cancelOrder, getDeliveryOrders } from '../controllers/orderController.js';
import { protect, authorize } from '../middleware/auth.js';
import { validateOrderProducts, validateOrderEmployees } from '../middleware/branchValidation.js';

const router = express.Router();

router.post('/', protect, authorize('customer'), validateOrderProducts, placeOrder);
router.get('/my', protect, authorize('customer'), getMyOrders);
router.get('/branch', protect, authorize('super_admin', 'branch_admin'), getBranchOrders);
router.get('/delivery', protect, authorize('delivery'), getDeliveryOrders);
router.patch('/:id/status', protect, authorize('super_admin', 'branch_admin', 'delivery'), validateOrderEmployees, updateOrderStatus);
router.patch('/:id/cancel', protect, cancelOrder);

export default router;
