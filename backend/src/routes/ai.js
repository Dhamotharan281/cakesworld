import express from 'express';
import { aiChat, getInventoryAlerts, getOrderAnalytics, generateCakeDescription } from '../services/aiService.js';
import { protect, authorize, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

router.post('/chat', optionalAuth, aiChat);
router.get('/inventory-alerts/:branchId', protect, authorize('super_admin', 'branch_admin'), getInventoryAlerts);
router.get('/analytics/:branchId', protect, authorize('super_admin', 'branch_admin'), getOrderAnalytics);
router.post('/generate-description', protect, authorize('super_admin', 'branch_admin'), generateCakeDescription);

export default router;
