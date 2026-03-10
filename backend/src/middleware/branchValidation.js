import Product from '../models/Product.js';
import { Inventory } from '../models/models.js';
import User from '../models/User.js';
import Order from '../models/Order.js';

/**
 * Validates that branch admin can only access their own branch data
 */
export const validateBranchAccess = (resourceType) => {
  return async (req, res, next) => {
    if (req.user.role === 'super_admin') {
      return next();
    }

    if (req.user.role !== 'branch_admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const resourceId = req.params.id;
    let resource;

    try {
      switch (resourceType) {
        case 'product':
          resource = await Product.findById(resourceId);
          break;
        case 'inventory':
          resource = await Inventory.findById(resourceId);
          break;
        case 'employee':
          resource = await User.findById(resourceId);
          break;
        case 'order':
          resource = await Order.findById(resourceId);
          break;
        default:
          return res.status(400).json({ success: false, message: 'Invalid resource type' });
      }

      if (!resource) {
        return res.status(404).json({ success: false, message: `${resourceType} not found` });
      }

      const resourceBranchId = resource.branchId?.toString() || resource.branch?.toString();
      const userBranchId = req.user.branchId?.toString();

      console.log('resourceBranchId:', resourceBranchId);
      console.log('userBranchId:', userBranchId);

      if (resourceBranchId !== userBranchId) {
        return res.status(403).json({ 
          success: false, 
          message: `Cannot access ${resourceType} from another branch` 
        });
      }

      next();
    } catch (error) {
      return res.status(500).json({ success: false, message: error.message });
    }
  };
};

/**
 * Validates that all products in an order belong to the same branch
 */
export const validateOrderProducts = async (req, res, next) => {
  const { items, branchId } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ success: false, message: 'Order must contain at least one item' });
  }

  if (!branchId) {
    return res.status(400).json({ success: false, message: 'Branch ID is required' });
  }

  try {
    for (const item of items) {
      const product = await Product.findById(item.productId);
      
      if (!product) {
        return res.status(400).json({ 
          success: false, 
          message: `Product not found: ${item.productId}` 
        });
      }

      if (product.branchId.toString() !== branchId) {
        return res.status(400).json({ 
          success: false, 
          message: `Product "${product.name}" does not belong to the selected branch. Cross-branch ordering is not allowed.` 
        });
      }

      if (!product.isAvailable) {
        return res.status(400).json({ 
          success: false, 
          message: `Product "${product.name}" is currently unavailable` 
        });
      }
    }

    next();
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Validates that assigned employees belong to the order's branch
 */
export const validateOrderEmployees = async (req, res, next) => {
  const { bakerId, deliveryId } = req.body;
  const orderId = req.params.id;

  if (!bakerId && !deliveryId) {
    return next();
  }

  try {
    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const orderBranchId = order.branch.toString();

    if (bakerId) {
      const baker = await User.findById(bakerId);
      if (!baker) {
        return res.status(400).json({ success: false, message: 'Baker not found' });
      }
      if (baker.branchId?.toString() !== orderBranchId) {
        return res.status(400).json({ 
          success: false, 
          message: 'Baker must belong to the same branch as the order' 
        });
      }
      if (baker.role !== 'baker') {
        return res.status(400).json({ success: false, message: 'User is not a baker' });
      }
    }

    if (deliveryId) {
      const delivery = await User.findById(deliveryId);
      if (!delivery) {
        return res.status(400).json({ success: false, message: 'Delivery partner not found' });
      }
      if (delivery.branchId?.toString() !== orderBranchId) {
        return res.status(400).json({ 
          success: false, 
          message: 'Delivery partner must belong to the same branch as the order' 
        });
      }
      if (delivery.role !== 'delivery') {
        return res.status(400).json({ success: false, message: 'User is not a delivery partner' });
      }
    }

    next();
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
