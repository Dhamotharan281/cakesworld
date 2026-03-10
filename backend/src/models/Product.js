import mongoose from 'mongoose';

const toppingSchema = new mongoose.Schema({
  name: String,
  price: { type: Number, default: 0 },
  image: String,
  isAvailable: { type: Boolean, default: true },
});

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, unique: true },
  description: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  offerPrice: { type: Number, default: null },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  branchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Branch', required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  images: [String],
  thumbnail: String,
  flavour: { type: String, enum: ['chocolate', 'vanilla', 'strawberry', 'butterscotch', 'red_velvet', 'pineapple', 'mango', 'mixed', 'other'], default: 'other' },
  type: { type: String, enum: ['veg', 'non_veg'], default: 'veg' },
  weight: { type: String, default: '500g' },
  preparationTime: { type: Number, default: 60 }, // minutes
  isAvailable: { type: Boolean, default: true },
  isNew: { type: Boolean, default: false },
  isBestseller: { type: Boolean, default: false },
  isFeatured: { type: Boolean, default: false },
  toppings: [toppingSchema],
  allergens: [String],
  ingredients: [String],
  servings: { type: String, default: '4-6' },
  shelfLife: { type: String, default: '2 days' },
  tags: [String],

  // Stats
  rating: { type: Number, default: 0 },
  totalReviews: { type: Number, default: 0 },
  totalOrders: { type: Number, default: 0 },

  // RAG vector embedding reference
  embeddingId: { type: String, default: null },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
});

// Auto-generate slug
productSchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') + '-' + Date.now();
  }
  next();
});

// Virtual: discountPercent
productSchema.virtual('discountPercent').get(function () {
  if (this.offerPrice && this.price > 0) {
    return Math.round(((this.price - this.offerPrice) / this.price) * 100);
  }
  return 0;
});

productSchema.virtual('effectivePrice').get(function () {
  return this.offerPrice || this.price;
});

productSchema.index({ name: 'text', description: 'text', tags: 'text' });
productSchema.index({ branchId: 1, isAvailable: 1 });
productSchema.index({ category: 1 });

export default mongoose.model('Product', productSchema);
