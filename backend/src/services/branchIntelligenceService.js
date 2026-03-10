import mongoose from 'mongoose';
import Branch from '../models/Branch.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { Category } from '../models/models.js';
import { generateCompletion } from '../config/ollama.js';

const STAFF_ROLES = ['baker', 'counter_staff', 'packaging_staff', 'delivery'];
const PENDING_STATUSES = ['pending', 'confirmed', 'preparing', 'ready', 'picked_up', 'out_for_delivery'];

const CSV_FIELDS = {
  orders_data: ['Order Number', 'Created At', 'Status', 'Payment Method', 'Customer Name', 'Customer Email', 'Total'],
  customer_analytics: ['Customer ID', 'Name', 'Email', 'Order Count', 'Revenue'],
  product_performance: ['Cake Name', 'Quantity Sold', 'Revenue'],
  revenue_data: ['Period', 'Revenue', 'Orders'],
};

const REPORT_TYPES = {
  sales_report: 'Sales Report',
  revenue_report: 'Revenue Report',
  branch_performance_report: 'Branch Performance Report',
};

const escapeCsv = (value) => {
  const safe = String(value ?? '').replace(/"/g, '""');
  return `"${safe}"`;
};

const formatDate = (date) => {
  const year = date.getUTCFullYear();
  const month = `${date.getUTCMonth() + 1}`.padStart(2, '0');
  const day = `${date.getUTCDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const normalizeArrayParam = (value) => {
  if (!value) return [];
  const raw = Array.isArray(value) ? value : [value];
  return raw
    .flatMap((item) => String(item).split(','))
    .map((item) => item.trim())
    .filter(Boolean);
};

export const parseIntelligenceFilters = (query = {}) => {
  const now = new Date();
  const defaultStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  defaultStart.setUTCDate(defaultStart.getUTCDate() - 29);

  const startDate = query.startDate ? new Date(query.startDate) : defaultStart;
  const endDate = query.endDate ? new Date(query.endDate) : now;

  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
    throw new Error('Invalid date range');
  }

  endDate.setUTCHours(23, 59, 59, 999);

  return {
    startDate,
    endDate,
    orderStatus: normalizeArrayParam(query.orderStatus),
    cakeCategory: normalizeArrayParam(query.cakeCategory),
    paymentMethod: normalizeArrayParam(query.paymentMethod),
    deliveryType: normalizeArrayParam(query.deliveryType),
    customerType: normalizeArrayParam(query.customerType),
  };
};

export const resolveBranchId = async (branchId, user) => {
  const userBranchId = user?.branchId?._id || user?.branchId;
  const resolvedBranchId = branchId === 'my' ? userBranchId : branchId;

  if (!resolvedBranchId || !mongoose.Types.ObjectId.isValid(resolvedBranchId)) {
    throw new Error('Invalid branch id');
  }

  if (user?.role === 'branch_admin' && String(resolvedBranchId) !== String(userBranchId)) {
    throw new Error('Not authorized to access this branch analytics');
  }

  const branch = await Branch.findById(resolvedBranchId).populate('adminId', 'name email phone');
  if (!branch) {
    throw new Error('Branch not found');
  }

  return {
    branch,
    branchObjectId: new mongoose.Types.ObjectId(resolvedBranchId),
  };
};

const buildBaseOrderMatch = (branchObjectId, filters) => {
  const match = {
    branch: branchObjectId,
    createdAt: { $gte: filters.startDate, $lte: filters.endDate },
  };

  if (filters.orderStatus.length) {
    match.status = { $in: filters.orderStatus };
  }

  if (filters.paymentMethod.length) {
    match.paymentMethod = { $in: filters.paymentMethod };
  }

  if (filters.deliveryType.length === 1) {
    if (filters.deliveryType[0] === 'scheduled') {
      match.scheduledFor = { $exists: true, $ne: null };
    } else if (filters.deliveryType[0] === 'instant') {
      match.$or = [{ scheduledFor: { $exists: false } }, { scheduledFor: null }];
    }
  }

  return match;
};

const resolveCategoryIds = async (cakeCategory) => {
  if (!cakeCategory.length) return [];

  const objectIdValues = cakeCategory.filter((value) => mongoose.Types.ObjectId.isValid(value)).map((value) => new mongoose.Types.ObjectId(value));
  const nameValues = cakeCategory.filter((value) => !mongoose.Types.ObjectId.isValid(value)).map((value) => value.toLowerCase());

  if (!nameValues.length) return objectIdValues;

  const categoriesByName = await Category.aggregate([
    { $match: { $expr: { $in: [{ $toLower: '$name' }, nameValues] } } },
    { $project: { _id: 1 } },
  ]);

  return [...objectIdValues, ...categoriesByName.map((item) => item._id)];
};

const resolveCategoryOrderIds = async (baseMatch, categoryIds) => {
  if (!categoryIds.length) return [];

  const matchingOrders = await Order.aggregate([
    { $match: baseMatch },
    { $unwind: '$items' },
    {
      $lookup: {
        from: 'products',
        localField: 'items.product',
        foreignField: '_id',
        as: 'product',
      },
    },
    { $unwind: '$product' },
    { $match: { 'product.category': { $in: categoryIds } } },
    { $group: { _id: '$_id' } },
  ]);

  return matchingOrders.map((item) => item._id);
};

const resolveCustomerTypeCustomerIds = async (branchObjectId, filters, candidateMatch) => {
  if (!filters.customerType.length) return [];

  const candidateCustomers = await Order.distinct('customer', candidateMatch);
  if (!candidateCustomers.length) return [];

  const customerTypes = await Order.aggregate([
    { $match: { branch: branchObjectId, customer: { $in: candidateCustomers } } },
    {
      $group: {
        _id: '$customer',
        firstOrderAt: { $min: '$createdAt' },
      },
    },
    {
      $project: {
        customerType: {
          $cond: [{ $lt: ['$firstOrderAt', filters.startDate] }, 'returning', 'new'],
        },
      },
    },
    { $match: { customerType: { $in: filters.customerType } } },
  ]);

  return customerTypes.map((item) => item._id);
};

const buildDateSeries = (startDate, endDate, keyedValues, mapValue) => {
  const rows = [];
  const cursor = new Date(Date.UTC(startDate.getUTCFullYear(), startDate.getUTCMonth(), startDate.getUTCDate()));
  const end = new Date(Date.UTC(endDate.getUTCFullYear(), endDate.getUTCMonth(), endDate.getUTCDate()));

  while (cursor <= end) {
    const key = formatDate(cursor);
    rows.push({
      date: key,
      ...mapValue(keyedValues[key] || {}),
    });
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  return rows;
};

const toKeyMap = (rows, key = '_id') => rows.reduce((acc, row) => {
  acc[row[key]] = row;
  return acc;
}, {});

const buildOrderTrendsSeries = (startDate, endDate, trendRows) => {
  const map = toKeyMap(trendRows);
  return buildDateSeries(startDate, endDate, map, (value) => ({
    completed: value.completed || 0,
    pending: value.pending || 0,
    cancelled: value.cancelled || 0,
  }));
};

const buildCustomerGrowthSeries = (startDate, endDate, growthRows) => {
  const map = toKeyMap(growthRows);
  return buildDateSeries(startDate, endDate, map, (value) => ({
    newCustomers: value.newCustomers || 0,
    returningCustomers: value.returningCustomers || 0,
  }));
};

const normalizeWeekday = (dayOfWeek) => {
  const names = {
    1: 'Sunday',
    2: 'Monday',
    3: 'Tuesday',
    4: 'Wednesday',
    5: 'Thursday',
    6: 'Friday',
    7: 'Saturday',
  };
  return names[dayOfWeek] || 'Unknown';
};

export const getBranchSummaryCardsData = async (filters) => {
  const branches = await Branch.find({}).populate('adminId', 'name email phone').sort('name');

  const orderStats = await Order.aggregate([
    {
      $match: {
        createdAt: { $gte: filters.startDate, $lte: filters.endDate },
      },
    },
    {
      $group: {
        _id: '$branch',
        totalRevenue: { $sum: '$total' },
        totalSales: { $sum: '$subtotal' },
        totalOrders: { $sum: 1 },
        completedOrders: { $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] } },
        pendingOrders: { $sum: { $cond: [{ $in: ['$status', PENDING_STATUSES] }, 1, 0] } },
        cancelledOrders: { $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] } },
      },
    },
  ]);

  const customerStats = await Order.aggregate([
    {
      $match: {
        createdAt: { $gte: filters.startDate, $lte: filters.endDate },
      },
    },
    { $group: { _id: { branch: '$branch', customer: '$customer' } } },
    { $group: { _id: '$_id.branch', totalCustomers: { $sum: 1 } } },
  ]);

  const staffStats = await User.aggregate([
    {
      $match: {
        role: { $in: STAFF_ROLES },
        isActive: true,
      },
    },
    { $group: { _id: '$branchId', activeStaffCount: { $sum: 1 } } },
  ]);

  const ordersByBranch = toKeyMap(orderStats);
  const customersByBranch = toKeyMap(customerStats);
  const staffByBranch = toKeyMap(staffStats);

  return branches.map((branch) => {
    const branchId = String(branch._id);
    const order = ordersByBranch[branchId] || {};
    const revenue = order.totalRevenue || 0;
    const totalOrders = order.totalOrders || 0;

    return {
      branchId,
      branchName: branch.name,
      location: branch.location,
      manager: branch.adminId ? {
        name: branch.adminId.name,
        email: branch.adminId.email,
        phone: branch.adminId.phone,
      } : null,
      isActive: branch.isActive,
      totalSales: order.totalSales || 0,
      totalRevenue: revenue,
      totalOrders,
      completedOrders: order.completedOrders || 0,
      pendingOrders: order.pendingOrders || 0,
      cancelledOrders: order.cancelledOrders || 0,
      totalCustomers: customersByBranch[branchId]?.totalCustomers || 0,
      averageOrderValue: totalOrders ? Math.round((revenue / totalOrders) * 100) / 100 : 0,
      activeStaffCount: staffByBranch[branchId]?.activeStaffCount || 0,
    };
  });
};

const getBranchAnalyticsCore = async (branchObjectId, branch, filters) => {
  const baseMatch = buildBaseOrderMatch(branchObjectId, filters);

  let categoryOrderIds = [];
  if (filters.cakeCategory.length) {
    const categoryIds = await resolveCategoryIds(filters.cakeCategory);
    if (!categoryIds.length) {
      return { summary: null, charts: null, filterMeta: { baseMatch, finalMatch: { _id: { $in: [] } } } };
    }
    categoryOrderIds = await resolveCategoryOrderIds(baseMatch, categoryIds);
    if (!categoryOrderIds.length) {
      return { summary: null, charts: null, filterMeta: { baseMatch, finalMatch: { _id: { $in: [] } } } };
    }
  }

  const candidateMatchForCustomerType = { ...baseMatch };
  if (categoryOrderIds.length) {
    candidateMatchForCustomerType._id = { $in: categoryOrderIds };
  }

  let customerTypeIds = [];
  if (filters.customerType.length) {
    customerTypeIds = await resolveCustomerTypeCustomerIds(branchObjectId, filters, candidateMatchForCustomerType);
    if (!customerTypeIds.length) {
      return { summary: null, charts: null, filterMeta: { baseMatch, finalMatch: { _id: { $in: [] } } } };
    }
  }

  const finalMatch = { ...baseMatch };
  if (categoryOrderIds.length) {
    finalMatch._id = { $in: categoryOrderIds };
  }
  if (customerTypeIds.length) {
    finalMatch.customer = { $in: customerTypeIds };
  }

  const [summaryRows, totalCustomers, totalCakesSoldRows, activeStaffCount, dailySalesRows, monthlyRevenueRows, bestSellingRows, orderTrendRows, hourlyRows, weekdayRows, customerGrowthRows] = await Promise.all([
    Order.aggregate([
      { $match: finalMatch },
      {
        $group: {
          _id: null,
          totalSales: { $sum: '$subtotal' },
          totalRevenue: { $sum: '$total' },
          totalOrders: { $sum: 1 },
          completedOrders: { $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] } },
          pendingOrders: { $sum: { $cond: [{ $in: ['$status', PENDING_STATUSES] }, 1, 0] } },
          cancelledOrders: { $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] } },
        },
      },
    ]),
    Order.distinct('customer', finalMatch),
    Order.aggregate([
      { $match: finalMatch },
      { $unwind: '$items' },
      { $group: { _id: null, totalCakesSold: { $sum: '$items.quantity' } } },
    ]),
    User.countDocuments({ branchId: branchObjectId, role: { $in: STAFF_ROLES }, isActive: true }),
    Order.aggregate([
      { $match: finalMatch },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          sales: { $sum: '$total' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate([
      { $match: finalMatch },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          revenue: { $sum: '$total' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate([
      { $match: finalMatch },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.name',
          quantity: { $sum: '$items.quantity' },
          revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
        },
      },
      { $sort: { quantity: -1 } },
      { $limit: 10 },
    ]),
    Order.aggregate([
      { $match: finalMatch },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] } },
          pending: { $sum: { $cond: [{ $in: ['$status', PENDING_STATUSES] }, 1, 0] } },
          cancelled: { $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] } },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate([
      { $match: finalMatch },
      {
        $group: {
          _id: { $hour: '$createdAt' },
          orders: { $sum: 1 },
          revenue: { $sum: '$total' },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate([
      { $match: finalMatch },
      {
        $group: {
          _id: { $dayOfWeek: '$createdAt' },
          orders: { $sum: 1 },
          revenue: { $sum: '$total' },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate([
      { $match: finalMatch },
      {
        $lookup: {
          from: 'orders',
          let: { customerId: '$customer', branchId: '$branch' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$customer', '$$customerId'] },
                    { $eq: ['$branch', '$$branchId'] },
                  ],
                },
              },
            },
            { $group: { _id: null, firstOrderAt: { $min: '$createdAt' } } },
          ],
          as: 'orderHistory',
        },
      },
      {
        $addFields: {
          firstOrderAt: { $ifNull: [{ $first: '$orderHistory.firstOrderAt' }, '$createdAt'] },
          day: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        },
      },
      {
        $addFields: {
          customerBucket: {
            $cond: [{ $lt: ['$firstOrderAt', filters.startDate] }, 'returning', 'new'],
          },
        },
      },
      {
        $group: {
          _id: {
            day: '$day',
            customer: '$customer',
            customerBucket: '$customerBucket',
          },
        },
      },
      {
        $group: {
          _id: '$_id.day',
          newCustomers: {
            $sum: { $cond: [{ $eq: ['$_id.customerBucket', 'new'] }, 1, 0] },
          },
          returningCustomers: {
            $sum: { $cond: [{ $eq: ['$_id.customerBucket', 'returning'] }, 1, 0] },
          },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  const summary = summaryRows[0] || {
    totalSales: 0,
    totalRevenue: 0,
    totalOrders: 0,
    completedOrders: 0,
    pendingOrders: 0,
    cancelledOrders: 0,
  };

  const totalOrders = summary.totalOrders || 0;
  const avgOrderValue = totalOrders ? Math.round((summary.totalRevenue / totalOrders) * 100) / 100 : 0;
  const totalCakesSold = totalCakesSoldRows[0]?.totalCakesSold || 0;

  const dailySalesMap = toKeyMap(dailySalesRows);
  const dailySales = buildDateSeries(filters.startDate, filters.endDate, dailySalesMap, (row) => ({
    sales: row.sales || 0,
    orders: row.orders || 0,
  }));

  const orderTrends = buildOrderTrendsSeries(filters.startDate, filters.endDate, orderTrendRows);
  const customerGrowth = buildCustomerGrowthSeries(filters.startDate, filters.endDate, customerGrowthRows);

  const monthMap = toKeyMap(monthlyRevenueRows);
  const monthlyRevenue = monthlyRevenueRows.map((row) => ({
    month: row._id,
    revenue: row.revenue || 0,
    orders: row.orders || 0,
  }));
  if (!monthlyRevenue.length && Object.keys(monthMap).length) {
    Object.values(monthMap).forEach((row) => {
      monthlyRevenue.push({
        month: row._id,
        revenue: row.revenue || 0,
        orders: row.orders || 0,
      });
    });
  }

  const bestSellingCakes = bestSellingRows.map((row) => ({
    cakeName: row._id || 'Unknown Cake',
    quantity: row.quantity || 0,
    revenue: Math.round((row.revenue || 0) * 100) / 100,
  }));

  const peakByHour = [...Array(24)].map((_, hour) => {
    const hourRow = hourlyRows.find((row) => row._id === hour);
    return {
      hour,
      label: `${String(hour).padStart(2, '0')}:00`,
      orders: hourRow?.orders || 0,
      revenue: hourRow?.revenue || 0,
    };
  });

  const peakByDay = [1, 2, 3, 4, 5, 6, 7].map((dayOfWeek) => {
    const dayRow = weekdayRows.find((row) => row._id === dayOfWeek);
    return {
      day: normalizeWeekday(dayOfWeek),
      orders: dayRow?.orders || 0,
      revenue: dayRow?.revenue || 0,
    };
  });

  return {
    summary: {
      branchId: String(branch._id),
      branchName: branch.name,
      branchManager: branch.adminId ? {
        name: branch.adminId.name,
        email: branch.adminId.email,
        phone: branch.adminId.phone,
      } : null,
      dateRange: {
        startDate: formatDate(filters.startDate),
        endDate: formatDate(filters.endDate),
      },
      totalSales: Math.round((summary.totalSales || 0) * 100) / 100,
      totalRevenue: Math.round((summary.totalRevenue || 0) * 100) / 100,
      totalOrders,
      completedOrders: summary.completedOrders || 0,
      pendingOrders: summary.pendingOrders || 0,
      cancelledOrders: summary.cancelledOrders || 0,
      totalCustomers: totalCustomers.length,
      averageOrderValue: avgOrderValue,
      totalCakesSold,
      activeStaffCount,
    },
    charts: {
      dailySales,
      monthlyRevenue,
      bestSellingCakes,
      customerGrowth,
      orderTrends,
      peakOrderingTimes: {
        byHour: peakByHour,
        byDay: peakByDay,
      },
    },
    filterMeta: {
      baseMatch,
      finalMatch,
    },
  };
};

export const getBranchAnalyticsData = async ({ branchObjectId, branch, filters }) => {
  const data = await getBranchAnalyticsCore(branchObjectId, branch, filters);

  if (!data.summary || !data.charts) {
    return {
      summary: {
        branchId: String(branch._id),
        branchName: branch.name,
        branchManager: branch.adminId ? {
          name: branch.adminId.name,
          email: branch.adminId.email,
          phone: branch.adminId.phone,
        } : null,
        dateRange: {
          startDate: formatDate(filters.startDate),
          endDate: formatDate(filters.endDate),
        },
        totalSales: 0,
        totalRevenue: 0,
        totalOrders: 0,
        completedOrders: 0,
        pendingOrders: 0,
        cancelledOrders: 0,
        totalCustomers: 0,
        averageOrderValue: 0,
        totalCakesSold: 0,
        activeStaffCount: await User.countDocuments({ branchId: branchObjectId, role: { $in: STAFF_ROLES }, isActive: true }),
      },
      charts: {
        dailySales: buildDateSeries(filters.startDate, filters.endDate, {}, () => ({ sales: 0, orders: 0 })),
        monthlyRevenue: [],
        bestSellingCakes: [],
        customerGrowth: buildDateSeries(filters.startDate, filters.endDate, {}, () => ({ newCustomers: 0, returningCustomers: 0 })),
        orderTrends: buildDateSeries(filters.startDate, filters.endDate, {}, () => ({ completed: 0, pending: 0, cancelled: 0 })),
        peakOrderingTimes: {
          byHour: [...Array(24)].map((_, hour) => ({ hour, label: `${String(hour).padStart(2, '0')}:00`, orders: 0, revenue: 0 })),
          byDay: [1, 2, 3, 4, 5, 6, 7].map((day) => ({ day: normalizeWeekday(day), orders: 0, revenue: 0 })),
        },
      },
    };
  }

  return data;
};

export const getBranchAIInsightsData = async ({ branchName, summary, charts }) => {
  const topCakes = charts.bestSellingCakes.slice(0, 3).map((item) => `${item.cakeName} (${item.quantity})`).join(', ') || 'No sales data';
  const recentSales = charts.dailySales.slice(-7).reduce((sum, day) => sum + (day.sales || 0), 0);
  const previousSales = charts.dailySales.slice(-14, -7).reduce((sum, day) => sum + (day.sales || 0), 0);
  const growth = previousSales > 0 ? Math.round(((recentSales - previousSales) / previousSales) * 100) : (recentSales > 0 ? 100 : 0);

  const prompt = `
Analyze branch business analytics and provide actionable insights.

Branch: ${branchName}
Total Revenue: INR ${summary.totalRevenue}
Total Orders: ${summary.totalOrders}
Completed Orders: ${summary.completedOrders}
Pending Orders: ${summary.pendingOrders}
Cancelled Orders: ${summary.cancelledOrders}
Average Order Value: INR ${summary.averageOrderValue}
Total Customers: ${summary.totalCustomers}
Top Cakes: ${topCakes}
Recent 7-day Sales: INR ${Math.round(recentSales)}
Previous 7-day Sales: INR ${Math.round(previousSales)}
7-day Growth: ${growth}%

Provide:
1. Sales growth analysis
2. Best performing cakes
3. Customer behavior trends
4. Demand forecast signal
5. Any anomaly
6. Recommended branch actions
`.trim();

  try {
    const aiText = await generateCompletion(prompt, 'You are a branch performance analyst for a cake business. Keep insights concise, practical, and data-backed.');
    return {
      model: 'ollama',
      generatedAt: new Date().toISOString(),
      summary: aiText,
    };
  } catch (_error) {
    const fallback = `${branchName} branch revenue is INR ${Math.round(summary.totalRevenue)} from ${summary.totalOrders} orders. `
      + `Weekly trend is ${growth >= 0 ? `up ${growth}%` : `down ${Math.abs(growth)}%`}. `
      + `Top cakes: ${topCakes}. Focus on reducing pending (${summary.pendingOrders}) and cancelled (${summary.cancelledOrders}) orders while upselling high-margin cakes.`;
    return {
      model: 'fallback',
      generatedAt: new Date().toISOString(),
      summary: fallback,
    };
  }
};

const buildSimplePdf = (title, lines) => {
  const sanitize = (value) => String(value)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');

  const contentLines = [];
  let y = 800;
  contentLines.push(`BT /F1 16 Tf 50 ${y} Td (${sanitize(title)}) Tj ET`);
  y -= 24;
  contentLines.push(`BT /F1 10 Tf 50 ${y} Td (${sanitize(`Generated: ${new Date().toISOString()}`)}) Tj ET`);
  y -= 18;

  lines.forEach((line) => {
    if (y < 50) return;
    contentLines.push(`BT /F1 10 Tf 50 ${y} Td (${sanitize(line)}) Tj ET`);
    y -= 14;
  });

  const contentStream = contentLines.join('\n');
  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    `5 0 obj\n<< /Length ${Buffer.byteLength(contentStream, 'utf8')} >>\nstream\n${contentStream}\nendstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((obj) => {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  });

  const xrefOffset = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  offsets.slice(1).forEach((offset) => {
    pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return Buffer.from(pdf, 'utf8');
};

export const buildPdfReportBuffer = ({ reportType, analytics }) => {
  const title = REPORT_TYPES[reportType] || 'Branch Intelligence Report';
  const summary = analytics.summary;
  const lines = [
    `Branch: ${summary.branchName}`,
    `Date Range: ${summary.dateRange.startDate} to ${summary.dateRange.endDate}`,
    `Total Sales: INR ${summary.totalSales}`,
    `Total Revenue: INR ${summary.totalRevenue}`,
    `Total Orders: ${summary.totalOrders}`,
    `Completed Orders: ${summary.completedOrders}`,
    `Pending Orders: ${summary.pendingOrders}`,
    `Cancelled Orders: ${summary.cancelledOrders}`,
    `Total Customers: ${summary.totalCustomers}`,
    `Average Order Value: INR ${summary.averageOrderValue}`,
    `Total Cakes Sold: ${summary.totalCakesSold}`,
    `Active Staff Count: ${summary.activeStaffCount}`,
  ];

  analytics.charts.bestSellingCakes.slice(0, 5).forEach((item, index) => {
    lines.push(`Top Cake ${index + 1}: ${item.cakeName} - Qty ${item.quantity}, Revenue INR ${item.revenue}`);
  });

  return buildSimplePdf(title, lines);
};

const rowsToCsv = (headers, rows) => {
  const csvRows = [headers.map(escapeCsv).join(',')];
  rows.forEach((row) => {
    csvRows.push(row.map(escapeCsv).join(','));
  });
  return csvRows.join('\n');
};

export const buildExcelCsvData = async ({ reportType, branchObjectId, analytics, filters }) => {
  const finalMatch = {
    branch: branchObjectId,
    createdAt: { $gte: filters.startDate, $lte: filters.endDate },
  };

  if (reportType === 'orders_data') {
    const orders = await Order.find(finalMatch).populate('customer', 'name email').sort('-createdAt').limit(500);
    const rows = orders.map((order) => ([
      order.orderNumber,
      order.createdAt.toISOString(),
      order.status,
      order.paymentMethod,
      order.customer?.name || '',
      order.customer?.email || '',
      order.total,
    ]));
    return rowsToCsv(CSV_FIELDS.orders_data, rows);
  }

  if (reportType === 'customer_analytics') {
    const customers = await Order.aggregate([
      { $match: finalMatch },
      {
        $group: {
          _id: '$customer',
          orderCount: { $sum: 1 },
          revenue: { $sum: '$total' },
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'customer',
        },
      },
      { $unwind: { path: '$customer', preserveNullAndEmptyArrays: true } },
      { $sort: { revenue: -1 } },
      { $limit: 500 },
    ]);

    const rows = customers.map((customer) => ([
      customer._id,
      customer.customer?.name || '',
      customer.customer?.email || '',
      customer.orderCount || 0,
      customer.revenue || 0,
    ]));
    return rowsToCsv(CSV_FIELDS.customer_analytics, rows);
  }

  if (reportType === 'product_performance') {
    const rows = analytics.charts.bestSellingCakes.map((item) => ([
      item.cakeName,
      item.quantity,
      item.revenue,
    ]));
    return rowsToCsv(CSV_FIELDS.product_performance, rows);
  }

  const revenueRows = analytics.charts.monthlyRevenue.map((item) => ([
    item.month,
    item.revenue,
    item.orders,
  ]));
  return rowsToCsv(CSV_FIELDS.revenue_data, revenueRows);
};

