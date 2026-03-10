// employee.js
import express from 'express';
import User from '../models/User.js';
import { protect, authorize, generateToken } from '../middleware/auth.js';
import { validateBranchAccess } from '../middleware/branchValidation.js';

const employeeRouter = express.Router();

employeeRouter.get('/', protect, authorize('super_admin', 'branch_admin'), async (req, res) => {
  const branchId = req.user.role === 'super_admin' ? req.query.branchId : req.user.branchId;
  const employees = await User.find({
    branchId,
    role: { $in: ['baker', 'counter_staff', 'packaging_staff', 'delivery'] },
  }).select('-password').sort('name');
  res.json({ success: true, employees });
});

employeeRouter.post('/', protect, authorize('super_admin', 'branch_admin'), async (req, res) => {
  const branchId = req.user.role === 'super_admin' ? req.body.branchId : req.user.branchId;
  
  if (!branchId) {
    return res.status(400).json({ success: false, message: 'Branch ID is required' });
  }
  
  // Branch admin can only create for their own branch
  if (req.user.role === 'branch_admin' && req.body.branchId && req.body.branchId !== req.user.branchId?.toString()) {
    return res.status(403).json({ success: false, message: 'Cannot create employees for other branches' });
  }
  
  const { name, email, password, role, phone } = req.body;
  const exists = await User.findOne({ email });
  if (exists) return res.status(400).json({ success: false, message: 'Email already exists' });
  const employee = await User.create({ name, email, password, role, phone, branchId, createdBy: req.user._id });
  res.status(201).json({ success: true, employee: employee.toJSON() });
});

employeeRouter.put('/:id', protect, authorize('super_admin', 'branch_admin'), validateBranchAccess('employee'), async (req, res) => {
  const updatedEmployee = await User.findByIdAndUpdate(req.params.id, req.body, { new: true }).select('-password');
  res.json({ success: true, employee: updatedEmployee });
});

employeeRouter.patch('/:id/toggle', protect, authorize('super_admin', 'branch_admin'), validateBranchAccess('employee'), async (req, res) => {
  const employee = await User.findById(req.params.id);
  if (!employee) return res.status(404).json({ success: false, message: 'Employee not found' });
  
  employee.isActive = !employee.isActive;
  await employee.save();
  res.json({ success: true, message: `Employee ${employee.isActive ? 'activated' : 'deactivated'}` });
});

export { employeeRouter as default };
