// delivery.js
import express from 'express';
import Order from '../models/Order.js';
import { protect, authorize } from '../middleware/auth.js';

const deliveryRouter = express.Router();

deliveryRouter.get('/orders', protect, authorize('delivery'), async (req, res) => {
  const orders = await Order.find({
    assignedDelivery: req.user._id,
  }).populate('customer', 'name phone').populate('branch', 'name address').sort('-updatedAt');
  res.json({ success: true, orders });
});

deliveryRouter.patch('/orders/:id/update', protect, authorize('delivery'), async (req, res) => {
  const { status } = req.body;
  const order = await Order.findOne({ _id: req.params.id, assignedDelivery: req.user._id });
  if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
  order.status = status;
  order.statusHistory.push({ status, updatedBy: req.user._id });
  if (status === 'delivered') order.deliveredAt = new Date();
  await order.save();
  if (req.io) req.io.to(`customer-${order.customer}`).emit('order-status-update', { orderId: order._id, status });
  res.json({ success: true, order });
});

export { deliveryRouter as default };
