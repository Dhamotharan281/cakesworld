import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import {
  createBillFromOrder,
  getBills,
  getBillById,
  updateBill,
  deleteBill,
  getBillStats,
} from '../controllers/billController.js';

const router = express.Router();

router.use(protect);
router.use(authorize('super_admin', 'branch_admin'));

router.get('/', getBills);
router.get('/stats', getBillStats);
router.get('/:id', getBillById);
router.post('/from-order/:orderId', createBillFromOrder);
router.patch('/:id', updateBill);
router.delete('/:id', deleteBill);

export default router;
