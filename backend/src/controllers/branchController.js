import Branch from '../models/Branch.js';
import User from '../models/User.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import mongoose from 'mongoose';

// @desc  Get all branches
// @route GET /api/branches
// @access Super Admin / Public (limited)
export const getBranches = async (req, res) => {
  try {
    const { active } = req.query;
    const filter = {};
    if (active === 'true') filter.isActive = true;

    const branches = await Branch.find(filter)
      .populate('adminId', 'name email phone')
      .sort('-createdAt');

    res.json({ success: true, count: branches.length, branches });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Get single branch
// @route GET /api/branches/:id
export const getBranch = async (req, res) => {
  try {
    const branch = await Branch.findById(req.params.id).populate('adminId', 'name email phone');
    if (!branch) return res.status(404).json({ success: false, message: 'Branch not found' });
    res.json({ success: true, branch });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Create branch (Super Admin)
// @route POST /api/branches
export const createBranch = async (req, res) => {
  try {
    const {
      name, branchCode, location, address, phone, email,
      openingTime, closingTime, deliveryRadius,
      minOrderAmount, deliveryCharge, taxPercent, description,
      adminName, adminEmail, adminPassword,
    } = req.body;

    // Check for duplicate email
    const exists = await Branch.findOne({ email });
    if (exists) return res.status(400).json({ success: false, message: 'Branch with this email already exists' });

    // Check for duplicate branch code
    const codeExists = await Branch.findOne({ branchCode: branchCode?.toUpperCase() });
    if (codeExists) return res.status(400).json({ success: false, message: 'Branch code already exists' });

    // Create Branch
    const branch = await Branch.create({
      name, branchCode: branchCode?.toUpperCase(), location, address, phone, email,
      openingTime, closingTime, deliveryRadius,
      minOrderAmount, deliveryCharge, taxPercent, description,
    });

    // Create Branch Admin user
    if (adminName && adminEmail && adminPassword) {
      const adminExists = await User.findOne({ email: adminEmail });
      if (adminExists) {
        await Branch.findByIdAndDelete(branch._id);
        return res.status(400).json({ success: false, message: 'Admin email already in use' });
      }

      const admin = await User.create({
        name: adminName,
        email: adminEmail,
        password: adminPassword,
        role: 'branch_admin',
        branchId: branch._id,
      });

      branch.adminId = admin._id;
      await branch.save();
    }

    const populatedBranch = await Branch.findById(branch._id).populate('adminId', 'name email');
    res.status(201).json({ success: true, message: 'Branch created successfully', branch: populatedBranch });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Update branch
// @route PUT /api/branches/:id
export const updateBranch = async (req, res) => {
  try {
    const branch = await Branch.findById(req.params.id);
    if (!branch) return res.status(404).json({ success: false, message: 'Branch not found' });

    // Branch admin can only update their own branch
    if (req.user.role === 'branch_admin' && branch._id.toString() !== req.user.branchId?.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this branch' });
    }

    const updatableFields = ['name', 'location', 'address', 'phone', 'email', 'openingTime', 'closingTime',
      'deliveryRadius', 'minOrderAmount', 'deliveryCharge', 'taxPercent', 'description', 'image'];

    updatableFields.forEach(field => {
      if (req.body[field] !== undefined) branch[field] = req.body[field];
    });

    await branch.save();
    res.json({ success: true, message: 'Branch updated', branch });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Toggle branch status
// @route PATCH /api/branches/:id/toggle
export const toggleBranchStatus = async (req, res) => {
  try {
    const branch = await Branch.findById(req.params.id);
    if (!branch) return res.status(404).json({ success: false, message: 'Branch not found' });
    branch.isActive = !branch.isActive;
    await branch.save();
    res.json({ success: true, message: `Branch ${branch.isActive ? 'activated' : 'deactivated'}`, branch });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Get branch stats
// @route GET /api/branches/:id/stats
export const getBranchStats = async (req, res) => {
  try {
    const staffRoles = ['baker', 'counter_staff', 'packaging_staff', 'delivery'];
    const pendingStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'picked_up', 'out_for_delivery'];
    const userBranchId = req.user?.branchId?._id || req.user?.branchId;
    const requestedBranchId = req.params.id === 'my' ? userBranchId : req.params.id;

    if (!requestedBranchId || !mongoose.Types.ObjectId.isValid(requestedBranchId)) {
      return res.status(400).json({ success: false, message: 'Invalid branch id' });
    }

    if (req.user.role === 'branch_admin' && String(requestedBranchId) !== String(userBranchId)) {
      return res.status(403).json({ success: false, message: 'Not authorized to access this branch stats' });
    }

    const branchObjectId = new mongoose.Types.ObjectId(requestedBranchId);
    const branch = await Branch.findById(branchObjectId).populate('adminId', 'name email phone');
    if (!branch) {
      return res.status(404).json({ success: false, message: 'Branch not found' });
    }

    const [totalOrders, totalRevenueAgg, totalCustomersList, totalCakesSoldAgg, statusAgg, paidOrders, totalEmployees, activeStaffCount, totalProducts] = await Promise.all([
      Order.countDocuments({ branch: branchObjectId }),
      Order.aggregate([
        { $match: { branch: branchObjectId, paymentStatus: 'paid' } },
        { $group: { _id: null, total: { $sum: '$total' } } },
      ]),
      Order.distinct('customer', { branch: branchObjectId }),
      Order.aggregate([
        { $match: { branch: branchObjectId, status: 'delivered' } },
        { $unwind: '$items' },
        { $group: { _id: null, total: { $sum: '$items.quantity' } } },
      ]),
      Order.aggregate([
        { $match: { branch: branchObjectId } },
        {
          $group: {
            _id: null,
            pendingOrders: { $sum: { $cond: [{ $in: ['$status', pendingStatuses] }, 1, 0] } },
            completedOrders: { $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] } },
            cancelledOrders: { $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] } },
            refundCount: {
              $sum: {
                $cond: [{ $or: [{ $eq: ['$status', 'refunded'] }, { $eq: ['$paymentStatus', 'refunded'] }] }, 1, 0],
              },
            },
          },
        },
      ]),
      Order.countDocuments({ branch: branchObjectId, paymentStatus: 'paid' }),
      User.countDocuments({ branchId: branchObjectId, role: { $in: staffRoles } }),
      User.countDocuments({ branchId: branchObjectId, role: { $in: staffRoles }, isActive: true }),
      Product.countDocuments({ branchId: branchObjectId, isAvailable: true }),
    ]);

    const now = new Date();
    const todayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const rangeStart = new Date(todayStart);
    rangeStart.setUTCDate(rangeStart.getUTCDate() - 29);

    const dailySalesRaw = await Order.aggregate([
      {
        $match: {
          branch: branchObjectId,
          paymentStatus: 'paid',
          createdAt: { $gte: rangeStart, $lte: now },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          sales: { $sum: '$total' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const dailySalesMap = dailySalesRaw.reduce((acc, day) => {
      acc[day._id] = { sales: day.sales || 0, orders: day.orders || 0 };
      return acc;
    }, {});

    const toDayKey = (date) => date.toISOString().slice(0, 10);
    const round2 = (value) => Math.round((value + Number.EPSILON) * 100) / 100;
    const buildSalesSeries = (days) => {
      const series = [];
      for (let offset = days - 1; offset >= 0; offset -= 1) {
        const date = new Date(todayStart);
        date.setUTCDate(date.getUTCDate() - offset);
        const key = toDayKey(date);
        const stats = dailySalesMap[key] || { sales: 0, orders: 0 };
        series.push({
          date: key,
          sales: round2(stats.sales),
          orders: stats.orders,
        });
      }
      return series;
    };

    const todaySales = round2((dailySalesMap[toDayKey(todayStart)] || {}).sales || 0);
    const yesterday = new Date(todayStart);
    yesterday.setUTCDate(yesterday.getUTCDate() - 1);
    const yesterdaySales = round2((dailySalesMap[toDayKey(yesterday)] || {}).sales || 0);

    let todayVsYesterdayPercent = 0;
    if (yesterdaySales === 0) {
      todayVsYesterdayPercent = todaySales === 0 ? 0 : 100;
    } else {
      todayVsYesterdayPercent = round2(((todaySales - yesterdaySales) / yesterdaySales) * 100);
    }

    const last7Days = buildSalesSeries(7);
    const last30Days = buildSalesSeries(30);
    const totalLast7DaysSales = round2(last7Days.reduce((sum, day) => sum + day.sales, 0));
    const totalLast30DaysSales = round2(last30Days.reduce((sum, day) => sum + day.sales, 0));

    const totalRevenue = round2(totalRevenueAgg[0]?.total || 0);
    const averageOrderValue = paidOrders > 0 ? round2(totalRevenue / paidOrders) : 0;
    const statusSummary = statusAgg[0] || {};

    res.json({
      success: true,
      stats: {
        branchName: branch.name,
        branchManager: branch.adminId
          ? {
            _id: branch.adminId._id,
            name: branch.adminId.name,
            email: branch.adminId.email,
            phone: branch.adminId.phone,
          }
          : null,
        totalOrders,
        totalRevenue,
        totalCustomers: totalCustomersList.length,
        totalCakesSold: totalCakesSoldAgg[0]?.total || 0,
        pendingOrders: statusSummary.pendingOrders || 0,
        completedOrders: statusSummary.completedOrders || 0,
        cancelledOrders: statusSummary.cancelledOrders || 0,
        refundCount: statusSummary.refundCount || 0,
        averageOrderValue,
        activeStaffCount,
        totalEmployees,
        totalProducts,
        dailySales: {
          today: todaySales,
          yesterday: yesterdaySales,
          todayVsYesterdayPercent,
          totalLast7DaysSales,
          totalLast30DaysSales,
          last7Days,
          last30Days,
        },
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
