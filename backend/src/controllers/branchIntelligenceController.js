import {
  parseIntelligenceFilters,
  resolveBranchId,
  getBranchSummaryCardsData,
  getBranchAnalyticsData,
  getBranchAIInsightsData,
  buildPdfReportBuffer,
  buildExcelCsvData,
} from '../services/branchIntelligenceService.js';

const resolveErrorStatus = (message) => {
  if (message === 'Invalid branch id') return 400;
  if (message === 'Branch not found') return 404;
  if (message === 'Not authorized to access this branch analytics') return 403;
  return 500;
};

const getRequestFilters = (req, res) => {
  try {
    return parseIntelligenceFilters(req.query);
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
    return null;
  }
};

export const getBranchSummaryCards = async (req, res) => {
  const filters = getRequestFilters(req, res);
  if (!filters) return;

  const cards = await getBranchSummaryCardsData(filters);
  res.json({
    success: true,
    module: 'Branch Intelligence Dashboard',
    filters: {
      startDate: filters.startDate.toISOString(),
      endDate: filters.endDate.toISOString(),
    },
    cards,
  });
};

export const getSelectedBranchAnalytics = async (req, res) => {
  const filters = getRequestFilters(req, res);
  if (!filters) return;

  try {
    const { branch, branchObjectId } = await resolveBranchId(req.params.branchId, req.user);
    const analytics = await getBranchAnalyticsData({ branchObjectId, branch, filters });

    res.json({
      success: true,
      module: 'Branch Intelligence Dashboard',
      filters: {
        branchId: req.params.branchId,
        ...req.query,
      },
      summary: analytics.summary,
      charts: analytics.charts,
    });
  } catch (error) {
    const status = resolveErrorStatus(error.message);
    res.status(status).json({ success: false, message: error.message });
  }
};

export const getSelectedBranchChartData = async (req, res) => {
  const filters = getRequestFilters(req, res);
  if (!filters) return;

  try {
    const { branch, branchObjectId } = await resolveBranchId(req.params.branchId, req.user);
    const analytics = await getBranchAnalyticsData({ branchObjectId, branch, filters });

    res.json({
      success: true,
      module: 'Branch Intelligence Dashboard',
      branchId: req.params.branchId,
      charts: analytics.charts,
    });
  } catch (error) {
    const status = resolveErrorStatus(error.message);
    res.status(status).json({ success: false, message: error.message });
  }
};

export const getFilteredBranchAnalytics = async (req, res) => {
  return getSelectedBranchAnalytics(req, res);
};

export const getSelectedBranchAIInsights = async (req, res) => {
  const filters = getRequestFilters(req, res);
  if (!filters) return;

  try {
    const { branch, branchObjectId } = await resolveBranchId(req.params.branchId, req.user);
    const analytics = await getBranchAnalyticsData({ branchObjectId, branch, filters });
    const insights = await getBranchAIInsightsData({
      branchName: branch.name,
      summary: analytics.summary,
      charts: analytics.charts,
    });

    res.json({
      success: true,
      module: 'Branch Intelligence Dashboard',
      branchId: req.params.branchId,
      insights,
    });
  } catch (error) {
    const status = resolveErrorStatus(error.message);
    res.status(status).json({ success: false, message: error.message });
  }
};

export const exportSelectedBranchPdf = async (req, res) => {
  const filters = getRequestFilters(req, res);
  if (!filters) return;

  const reportType = req.query.reportType || 'branch_performance_report';

  try {
    const { branch, branchObjectId } = await resolveBranchId(req.params.branchId, req.user);
    const analytics = await getBranchAnalyticsData({ branchObjectId, branch, filters });

    const pdfBuffer = buildPdfReportBuffer({
      reportType,
      analytics,
    });

    const filename = `${branch.name.replace(/\s+/g, '-').toLowerCase()}-${reportType}.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(pdfBuffer);
  } catch (error) {
    const status = resolveErrorStatus(error.message);
    res.status(status).json({ success: false, message: error.message });
  }
};

export const exportSelectedBranchExcel = async (req, res) => {
  const filters = getRequestFilters(req, res);
  if (!filters) return;

  const reportType = req.query.reportType || 'orders_data';

  try {
    const { branch, branchObjectId } = await resolveBranchId(req.params.branchId, req.user);
    const analytics = await getBranchAnalyticsData({ branchObjectId, branch, filters });
    const csvData = await buildExcelCsvData({
      reportType,
      branchObjectId,
      analytics,
      filters,
    });

    const filename = `${branch.name.replace(/\s+/g, '-').toLowerCase()}-${reportType}.csv`;
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csvData);
  } catch (error) {
    const status = resolveErrorStatus(error.message);
    res.status(status).json({ success: false, message: error.message });
  }
};
