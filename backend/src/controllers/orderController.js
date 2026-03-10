import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';

// @desc  Place order (customer)
// @route POST /api/orders
export const placeOrder = async (req, res) => {
  const { items, deliveryAddress, branchId, paymentMethod, couponCode, walletPointsUsed, specialInstructions, scheduledFor } = req.body;

  // Calculate totals
  let subtotal = 0;
  const orderItems = [];

  for (const item of items) {
    const product = await Product.findById(item.productId);
    if (!product || !product.isAvailable) {
      return res.status(400).json({ success: false, message: `${item.name || 'A product'} is not available` });
    }
    
    const price = product.offerPrice || product.price;
    const toppingTotal = (item.toppings || []).reduce((sum, t) => sum + (t.price || 0), 0);
    const itemTotal = (price + toppingTotal) * item.quantity;
    subtotal += itemTotal;

    orderItems.push({
      product: product._id,
      name: product.name,
      image: product.thumbnail || product.images?.[0],
      price: price + toppingTotal,
      quantity: item.quantity,
      type: product.type,
      cakeMessage: item.cakeMessage,
      celebrationFor: item.celebrationFor,
      toppings: item.toppings || [],
    });
  }

  // Get branch details for charges
  const Branch = (await import('../models/Branch.js')).default;
  const branch = await Branch.findById(branchId);
  if (!branch || !branch.isActive) {
    return res.status(400).json({ success: false, message: 'Selected branch is not available' });
  }

  const deliveryCharge = branch.deliveryCharge || 50;
  const taxAmount = Math.round((subtotal * (branch.taxPercent || 5)) / 100);

  // Coupon discount
  let couponDiscount = 0;
  if (couponCode) {
    const { Coupon } = await import('../models/models.js');
    const coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), isActive: true });
    if (coupon && subtotal >= coupon.minOrderAmount) {
      if (coupon.discountType === 'percent') {
        couponDiscount = Math.min((subtotal * coupon.discountValue) / 100, coupon.maxDiscount || Infinity);
      } else {
        couponDiscount = coupon.discountValue;
      }
      await Coupon.findByIdAndUpdate(coupon._id, { $inc: { usedCount: 1 } });
    }
  }

  // Wallet points
  let walletUsed = 0;
  if (walletPointsUsed && walletPointsUsed > 0) {
    const customer = await User.findById(req.user._id);
    walletUsed = Math.min(walletPointsUsed, customer.walletPoints);
  }

  const total = Math.max(0, subtotal + deliveryCharge + taxAmount - couponDiscount - walletUsed);

  const order = await Order.create({
    customer: req.user._id,
    branch: branchId,
    items: orderItems,
    deliveryAddress,
    subtotal,
    deliveryCharge,
    tax: taxAmount,
    discount: couponDiscount,
    walletPointsUsed: walletUsed,
    couponCode,
    couponDiscount,
    total,
    paymentMethod,
    specialInstructions,
    scheduledFor,
    statusHistory: [{ status: 'pending', updatedBy: req.user._id }],
  });

  // Deduct wallet points
  if (walletUsed > 0) {
    await User.findByIdAndUpdate(req.user._id, { $inc: { walletPoints: -walletUsed, totalOrders: 1 } });
  } else {
    await User.findByIdAndUpdate(req.user._id, { $inc: { totalOrders: 1 } });
  }

  // Notify branch via Socket.IO
  if (req.io) {
    req.io.to(`branch-${branchId}`).emit('new-order', {
      orderId: order._id,
      orderNumber: order.orderNumber,
      total: order.total,
    });
  }

  res.status(201).json({ success: true, message: 'Order placed successfully', order });
};

// @desc  Get customer orders
// @route GET /api/orders/my
export const getMyOrders = async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  const filter = { customer: req.user._id };
  if (status) filter.status = status;

  const skip = (Number(page) - 1) * Number(limit);
  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('branch', 'name location')
      .populate('items.product', 'name images')
      .sort('-createdAt')
      .skip(skip)
      .limit(Number(limit)),
    Order.countDocuments(filter),
  ]);

  res.json({ success: true, orders, total, totalPages: Math.ceil(total / Number(limit)) });
};

// @desc  Get branch orders (branch admin)
// @route GET /api/orders/branch
export const getBranchOrders = async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const branchId = req.user.role === 'super_admin' ? req.query.branchId : req.user.branchId;
  const filter = { branch: branchId };
  if (status) filter.status = status;

  const skip = (Number(page) - 1) * Number(limit);
  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('customer', 'name phone email')
      .populate('assignedBaker', 'name')
      .populate('assignedDelivery', 'name phone')
      .sort('-createdAt')
      .skip(skip)
      .limit(Number(limit)),
    Order.countDocuments(filter),
  ]);

  res.json({ success: true, orders, total, totalPages: Math.ceil(total / Number(limit)) });
};

// @desc  Update order status
// @route PATCH /api/orders/:id/status
export const updateOrderStatus = async (req, res) => {
  const { status, note, bakerId, deliveryId } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
  
  // Branch isolation - branch admin can only update their branch orders
  if (req.user.role === 'branch_admin' && order.branch.toString() !== req.user.branchId?.toString()) {
    return res.status(403).json({ success: false, message: 'Not authorized to update this order' });
  }

  order.status = status;
  order.statusHistory.push({ status, updatedBy: req.user._id, note });

  if (bakerId) order.assignedBaker = bakerId;
  if (deliveryId) order.assignedDelivery = deliveryId;

  if (status === 'delivered') {
    order.deliveredAt = new Date();
    order.paymentStatus = order.paymentMethod === 'cod' ? 'paid' : order.paymentStatus;
    // Award loyalty points
    const points = Math.floor(order.total / 100);
    await User.findByIdAndUpdate(order.customer, { $inc: { walletPoints: points } });
  }

  await order.save();

  // Notify customer and delivery via socket
  if (req.io) {
    req.io.to(`customer-${order.customer}`).emit('order-status-update', { orderId: order._id, status, orderNumber: order.orderNumber });
    if (order.assignedDelivery && ['picked_up', 'out_for_delivery', 'delivered'].includes(status)) {
      req.io.to(`delivery-${order.assignedDelivery}`).emit('delivery-update', { orderId: order._id, status });
    }
  }

  res.json({ success: true, message: 'Order status updated', order });
};

// @desc  Cancel order
// @route PATCH /api/orders/:id/cancel
export const cancelOrder = async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

  if (!['pending', 'confirmed'].includes(order.status)) {
    return res.status(400).json({ success: false, message: 'Order cannot be cancelled at this stage' });
  }

  // Only customer who owns it or branch admin of that branch can cancel
  if (req.user.role === 'customer' && order.customer.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }
  
  if (req.user.role === 'branch_admin' && order.branch.toString() !== req.user.branchId?.toString()) {
    return res.status(403).json({ success: false, message: 'Not authorized to cancel this order' });
  }

  order.status = 'cancelled';
  order.statusHistory.push({ status: 'cancelled', updatedBy: req.user._id, note: req.body.reason });
  await order.save();

  res.json({ success: true, message: 'Order cancelled', order });
};

// @desc  Get delivery orders
// @route GET /api/orders/delivery
export const getDeliveryOrders = async (req, res) => {
  const orders = await Order.find({ assignedDelivery: req.user._id, status: { $in: ['ready', 'picked_up', 'out_for_delivery'] } })
    .populate('customer', 'name phone')
    .populate('branch', 'name address phone')
    .sort('-updatedAt');

  res.json({ success: true, orders });
};
