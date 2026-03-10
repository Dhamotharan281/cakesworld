import express from 'express';
import { getBranches, getBranch, createBranch, updateBranch, toggleBranchStatus, getBranchStats } from '../controllers/branchController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getBranches);
router.get('/:id', getBranch);
router.get('/:id/stats', protect, authorize('super_admin', 'branch_admin'), getBranchStats);
router.post('/', protect, authorize('super_admin'), createBranch);
router.put('/:id', protect, authorize('super_admin', 'branch_admin'), updateBranch);
router.patch('/:id/toggle', protect, authorize('super_admin'), toggleBranchStatus);

export default router;
