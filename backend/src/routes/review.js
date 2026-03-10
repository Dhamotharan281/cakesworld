import express from 'express';
import { Review } from '../models/models.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/product/:productId', async (req, res) => {
  const reviews = await Review.find({ product: req.params.productId, isApproved: true })
    .populate('customer', 'name avatar')
    .sort('-createdAt');
  res.json({ success: true, reviews });
});

router.post('/', protect, authorize('customer'), async (req, res) => {
  const { productId, orderId, rating, comment } = req.body;
  const order = await Order.findOne({ _id: orderId, customer: req.user._id, status: 'delivered' });
  if (!order) return res.status(400).json({ success: false, message: 'You can only review delivered orders' });

  const existing = await Review.findOne({ product: productId, customer: req.user._id });
  if (existing) return res.status(400).json({ success: false, message: 'You already reviewed this product' });

  const review = await Review.create({
    product: productId,
    customer: req.user._id,
    order: orderId,
    rating,
    comment,
  });

  // Update product rating
  const reviews = await Review.find({ product: productId });
  const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  await Product.findByIdAndUpdate(productId, { rating: avgRating, totalReviews: reviews.length });
  await Order.findByIdAndUpdate(orderId, { isRated: true });

  res.status(201).json({ success: true, review });
});

export default router;
