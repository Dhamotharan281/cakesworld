// product.js
import express from 'express';
import { getProducts, getProduct, createProduct, updateProduct, deleteProduct, toggleAvailability } from '../controllers/productController.js';
import { protect, authorize } from '../middleware/auth.js';
import { validateBranchAccess } from '../middleware/branchValidation.js';

const productRouter = express.Router();
productRouter.get('/', getProducts);
productRouter.get('/:id', getProduct);
productRouter.post('/', protect, authorize('super_admin', 'branch_admin'), createProduct);
productRouter.put('/:id', protect, authorize('super_admin', 'branch_admin'), validateBranchAccess('product'), updateProduct);
productRouter.delete('/:id', protect, authorize('super_admin', 'branch_admin'), validateBranchAccess('product'), deleteProduct);
productRouter.patch('/:id/toggle', protect, authorize('super_admin', 'branch_admin'), validateBranchAccess('product'), toggleAvailability);

export { productRouter as default };
