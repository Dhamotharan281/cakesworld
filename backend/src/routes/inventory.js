// inventory.js
import express from 'express';
import { Inventory } from '../models/models.js';
import { protect, authorize } from '../middleware/auth.js';
import { validateBranchAccess } from '../middleware/branchValidation.js';

const inventoryRouter = express.Router();

inventoryRouter.get('/', protect, authorize('super_admin', 'branch_admin'), async (req, res) => {
  try {
    const branchId = req.user.role === 'super_admin' ? req.query.branchId : (req.user.branchId?._id || req.user.branchId);
    const items = await Inventory.find({ branchId }).sort('itemName');
    res.json({ success: true, items });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

inventoryRouter.post('/', protect, authorize('super_admin', 'branch_admin'), async (req, res) => {
  try {
    const branchId = req.user.role === 'super_admin' ? req.body.branchId : (req.user.branchId?._id || req.user.branchId);
    
    if (!branchId) {
      return res.status(400).json({ success: false, message: 'Branch ID is required' });
    }
    
    // Branch admin can only create for their own branch
    if (req.user.role === 'branch_admin' && req.body.branchId && req.body.branchId !== branchId.toString()) {
      return res.status(403).json({ success: false, message: 'Cannot create inventory for other branches' });
    }
    
    const item = await Inventory.create({ ...req.body, branchId, createdBy: req.user._id });
    res.status(201).json({ success: true, item });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

inventoryRouter.put('/:id', protect, authorize('super_admin', 'branch_admin'), validateBranchAccess('inventory'), async (req, res) => {
  const updatedItem = await Inventory.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ success: true, item: updatedItem });
});

inventoryRouter.patch('/:id/restock', protect, authorize('super_admin', 'branch_admin'), validateBranchAccess('inventory'), async (req, res) => {
  const { quantity } = req.body;
  const item = await Inventory.findById(req.params.id);
  if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
  
  item.currentQuantity += Number(quantity);
  item.lastRestocked = new Date();
  item.restockHistory.push({ quantity, addedBy: req.user._id });
  await item.save();
  res.json({ success: true, message: 'Restocked successfully', item });
});

inventoryRouter.delete('/:id', protect, authorize('super_admin', 'branch_admin'), validateBranchAccess('inventory'), async (req, res) => {
  await Inventory.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Item deleted' });
});

export { inventoryRouter as default };
