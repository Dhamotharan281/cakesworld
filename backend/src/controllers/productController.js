import Product from '../models/Product.js';
import { Category } from '../models/models.js';

// @desc  Get products (public + filtered)
// @route GET /api/products
export const getProducts = async (req, res) => {
  const { branch, category, type, search, featured, bestseller, minPrice, maxPrice, page = 1, limit = 20 } = req.query;

  const filter = {};
  if (branch) filter.branchId = branch;
  if (category) filter.category = category;
  if (type) filter.type = type;
  if (featured === 'true') filter.isFeatured = true;
  if (bestseller === 'true') filter.isBestseller = true;
  
  // Admin can see all products, customers only see available
  if (!req.user || req.user.role === 'customer') {
    filter.isAvailable = true;
  }

  if (search) {
    filter.$text = { $search: search };
  }

  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug')
      .populate('branchId', 'name location')
      .sort(search ? { score: { $meta: 'textScore' } } : '-createdAt')
      .skip(skip)
      .limit(Number(limit)),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    count: products.length,
    total,
    totalPages: Math.ceil(total / Number(limit)),
    currentPage: Number(page),
    products,
  });
};

// @desc  Get single product
// @route GET /api/products/:id
export const getProduct = async (req, res) => {
  const product = await Product.findById(req.params.id)
    .populate('category', 'name slug')
    .populate('branchId', 'name location phone');

  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  res.json({ success: true, product });
};

// @desc  Create product (branch admin)
// @route POST /api/products
export const createProduct = async (req, res) => {
  try {
    const branchId = req.user.role === 'super_admin' ? req.body.branchId : (req.user.branchId?._id || req.user.branchId);
    
    if (!branchId) {
      return res.status(400).json({ success: false, message: 'Branch ID is required' });
    }
    
    // Branch admin can only create for their own branch
    if (req.user.role === 'branch_admin' && req.body.branchId && req.body.branchId !== branchId.toString()) {
      return res.status(403).json({ success: false, message: 'Cannot create products for other branches' });
    }

    if (req.file) {
      if (!req.body.images) {
        req.body.images = [];
      }
      req.body.images.push(req.file.location);
    }
    
    const product = await Product.create({ ...req.body, branchId, createdBy: req.user._id });

    // Update category product count
    await Category.findByIdAndUpdate(product.category, { $inc: { productCount: 1 } });

    res.status(201).json({ success: true, message: 'Product created', product });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc  Update product
// @route PUT /api/products/:id
export const updateProduct = async (req, res) => {
  if (req.file) {
    if (!req.body.images) {
      req.body.images = [];
    }
    req.body.images.push(req.file.location);
  }
  console.log('Updating product with data:', req.body);
  console.log('Product ID:', req.params.id);
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  res.json({ success: true, message: 'Product updated', product });
};

// @desc  Delete product
// @route DELETE /api/products/:id
export const deleteProduct = async (req, res) => {
  console.log('Attempting to delete product with ID:', req.params.id);
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

  await Category.findByIdAndUpdate(product.category, { $inc: { productCount: -1 } });
  await product.deleteOne();
  res.json({ success: true, message: 'Product deleted' });
};

// @desc  Toggle availability
// @route PATCH /api/products/:id/toggle
export const toggleAvailability = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  
  product.isAvailable = !product.isAvailable;
  await product.save();
  res.json({ success: true, message: `Product ${product.isAvailable ? 'available' : 'unavailable'}`, product });
};

// @desc  Get categories
// @route GET /api/products/categories
export const getCategories = async (req, res) => {
  const categories = await Category.find({ isActive: true }).sort('sortOrder name');
  res.json({ success: true, categories });
};
