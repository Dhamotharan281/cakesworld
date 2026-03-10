import express from 'express';
import { protect, authorize } from '../middleware/auth.js';
import {
  getBranchSummaryCards,
  getSelectedBranchAnalytics,
  getSelectedBranchChartData,
  getFilteredBranchAnalytics,
  getSelectedBranchAIInsights,
  exportSelectedBranchPdf,
  exportSelectedBranchExcel,
} from '../controllers/branchIntelligenceController.js';

const router = express.Router();

router.use(protect, authorize('super_admin'));

router.get('/summary-cards', getBranchSummaryCards);
router.get('/:branchId/analytics', getSelectedBranchAnalytics);
router.get('/:branchId/charts', getSelectedBranchChartData);
router.get('/:branchId/filtered', getFilteredBranchAnalytics);
router.get('/:branchId/ai-insights', getSelectedBranchAIInsights);
router.get('/:branchId/export/pdf', exportSelectedBranchPdf);
router.get('/:branchId/export/excel', exportSelectedBranchExcel);

export default router;
