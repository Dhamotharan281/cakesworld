import Bill from '../models/Bill.js';
import Order from '../models/Order.js';
import Branch from '../models/Branch.js';

// @desc  Create bill from order
// @route POST /api/bills/from-order/:orderId
export const createBillFromOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await Order.findById(orderId).populate('branch customer');
    
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Check if bill already exists for this order
    const existingBill = await Bill.findOne({ order: orderId });
    if (existingBill) {
      return res.status(400).json({ success: false, message: 'Bill already exists for this order', bill: existingBill });
    }

    const billItems = order.items.map(item => ({
      product: item.product,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      total: item.price * item.quantity,
    }));

    const bill = await Bill.create({
      order: order._id,
      customer: order.customer._id,
      branch: order.branch._id,
      branchName: order.branch.name,
      items: billItems,
      subtotal: order.subtotal,
      tax: order.tax,
      deliveryCharge: order.deliveryCharge,
      discount: order.discount,
      total: order.total,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      status: order.paymentStatus === 'paid' ? 'paid' : 'issued',
    });

    res.status(201).json({ success: true, bill });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Get all bills
// @route GET /api/bills
export const getBills = async (req, res) => {
  try {
    const { page = 1, limit = 20, branchId, status, startDate, endDate } = req.query;
    const filter = {};

    // Branch isolation
    if (req.user.role === 'branch_admin') {
      filter.branch = req.user.branchId;
    } else if (branchId) {
      filter.branch = branchId;
    }

    if (status) filter.status = status;
    
    if (startDate || endDate) {
      filter.billingDate = {};
      if (startDate) filter.billingDate.$gte = new Date(startDate);
      if (endDate) filter.billingDate.$lte = new Date(endDate);
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [bills, total] = await Promise.all([
      Bill.find(filter)
        .populate('customer', 'name email phone')
        .populate('branch', 'name')
        .sort('-billingDate')
        .skip(skip)
        .limit(Number(limit)),
      Bill.countDocuments(filter),
    ]);

    res.json({
      success: true,
      bills,
      total,
      totalPages: Math.ceil(total / Number(limit)),
      currentPage: Number(page),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Get single bill
// @route GET /api/bills/:id
export const getBillById = async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id)
      .populate('customer', 'name email phone')
      .populate('branch', 'name address phone email')
      .populate('order', 'orderNumber createdAt');

    if (!bill) {
      return res.status(404).json({ success: false, message: 'Bill not found' });
    }

    // Authorization check
    if (req.user.role === 'branch_admin' && bill.branch.toString() !== req.user.branchId.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    res.json({ success: true, bill });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Update bill
// @route PATCH /api/bills/:id
export const updateBill = async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id);
    if (!bill) {
      return res.status(404).json({ success: false, message: 'Bill not found' });
    }

    // Authorization check
    if (req.user.role === 'branch_admin' && bill.branch.toString() !== req.user.branchId.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const updatedBill = await Bill.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    res.json({ success: true, bill: updatedBill });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Delete bill
// @route DELETE /api/bills/:id
export const deleteBill = async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id);
    if (!bill) {
      return res.status(404).json({ success: false, message: 'Bill not found' });
    }

    // Only super_admin can delete
    if (req.user.role !== 'super_admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await Bill.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Bill deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Get billing reports/stats
// @route GET /api/bills/stats
export const getBillStats = async (req, res) => {
  try {
    const { branchId, startDate, endDate } = req.query;
    const filter = {};

    if (req.user.role === 'branch_admin') {
      filter.branch = req.user.branchId;
    } else if (branchId) {
      filter.branch = branchId;
    }

    if (startDate || endDate) {
      filter.billingDate = {};
      if (startDate) filter.billingDate.$gte = new Date(startDate);
      if (endDate) filter.billingDate.$lte = new Date(endDate);
    }

    const stats = await Bill.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$total' },
          totalBills: { $sum: 1 },
          averageBillValue: { $avg: '$total' },
          totalTax: { $sum: '$tax' },
          totalDiscount: { $sum: '$discount' },
        },
      },
    ]);

    res.json({ success: true, stats: stats[0] || {} });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
