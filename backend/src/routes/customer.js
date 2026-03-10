// customer.js
import express from 'express';
import User from '../models/User.js';
import { protect, authorize } from '../middleware/auth.js';

const customerRouter = express.Router();

customerRouter.get('/', protect, authorize('super_admin', 'branch_admin'), async (req, res) => {
  const customers = await User.find({ role: 'customer' }).select('-password').sort('-createdAt');
  res.json({ success: true, customers });
});

export { customerRouter as default };
