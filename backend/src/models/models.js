import mongoose from 'mongoose';

// Category Model
const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: String,
  description: String,
  image: String,
  icon: String,
  isActive: { type: Boolean, default: true },
  sortOrder: { type: Number, default: 0 },
  productCount: { type: Number, default: 0 },
}, { timestamps: true });

categorySchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  }
  next();
});

export const Category = mongoose.model('Category', categorySchema);

// Inventory Model
const inventorySchema = new mongoose.Schema({
  branchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Branch', required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  itemName: { type: String, required: true, trim: true },
  unit: { type: String, enum: ['kg', 'g', 'litre', 'ml', 'pieces', 'bottles', 'packets'], default: 'kg' },
  currentQuantity: { type: Number, required: true, default: 0 },
  minQuantity: { type: Number, required: true, default: 1 },
  maxQuantity: { type: Number, default: 100 },
  unitPrice: { type: Number, default: 0 },
  supplier: String,
  category: { type: String, enum: ['ingredients', 'packaging', 'equipment', 'other'], default: 'ingredients' },
  lastRestocked: Date,
  restockHistory: [{
    quantity: Number,
    date: { type: Date, default: Date.now },
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  }],
}, {
  timestamps: true,
  toJSON: { virtuals: true },
});

inventorySchema.virtual('status').get(function () {
  if (this.currentQuantity <= 0) return 'out_of_stock';
  if (this.currentQuantity <= this.minQuantity) return 'low_stock';
  return 'available';
});

inventorySchema.virtual('statusLabel').get(function () {
  const map = { out_of_stock: 'Out of Stock', low_stock: 'Low Stock', available: 'Available' };
  return map[this.status];
});

inventorySchema.index({ branchId: 1 });
export const Inventory = mongoose.model('Inventory', inventorySchema);

// Review Model
const reviewSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, trim: true },
  images: [String],
  isVerified: { type: Boolean, default: true },
  isApproved: { type: Boolean, default: true },
  helpfulCount: { type: Number, default: 0 },
}, { timestamps: true });

reviewSchema.index({ product: 1, customer: 1 }, { unique: true });
export const Review = mongoose.model('Review', reviewSchema);

// Coupon Model
const couponSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true },
  description: String,
  discountType: { type: String, enum: ['percent', 'flat'], default: 'percent' },
  discountValue: { type: Number, required: true },
  maxDiscount: Number,
  minOrderAmount: { type: Number, default: 0 },
  usageLimit: { type: Number, default: null },
  usedCount: { type: Number, default: 0 },
  validFrom: Date,
  validTo: Date,
  isActive: { type: Boolean, default: true },
  applicableBranches: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Branch' }],
}, { timestamps: true });

export const Coupon = mongoose.model('Coupon', couponSchema);
