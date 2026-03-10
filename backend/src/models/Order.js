import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: String,
  image: String,
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
  type: { type: String, enum: ['veg', 'non_veg'] },
  cakeMessage: String,
  celebrationFor: String,
  toppings: [{
    name: String,
    price: Number,
  }],
});

const statusHistorySchema = new mongoose.Schema({
  status: String,
  timestamp: { type: Date, default: Date.now },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  note: String,
});

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, unique: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  branch: { type: mongoose.Schema.Types.ObjectId, ref: 'Branch', required: true },
  items: [orderItemSchema],
  deliveryAddress: {
    label: String,
    fullName: String,
    phone: String,
    line1: String,
    line2: String,
    city: String,
    state: String,
    pincode: String,
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'preparing', 'ready', 'picked_up', 'out_for_delivery', 'delivered', 'cancelled', 'refunded'],
    default: 'pending',
  },
  statusHistory: [statusHistorySchema],
  assignedBaker: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  assignedDelivery: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },

  // Pricing
  subtotal: { type: Number, required: true },
  deliveryCharge: { type: Number, default: 0 },
  tax: { type: Number, default: 0 },
  discount: { type: Number, default: 0 },
  walletPointsUsed: { type: Number, default: 0 },
  total: { type: Number, required: true },

  // Payment
  paymentMethod: { type: String, enum: ['paypal', 'cod', 'wallet'], default: 'cod' },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending' },
  paypalOrderId: String,
  paypalPaymentId: String,

  // Applied offer/coupon
  couponCode: String,
  couponDiscount: { type: Number, default: 0 },

  // Scheduling
  scheduledFor: Date,
  estimatedDelivery: Date,
  deliveredAt: Date,

  // Notes
  specialInstructions: String,
  isRated: { type: Boolean, default: false },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
});

// Auto-generate order number
orderSchema.pre('save', async function (next) {
  if (!this.orderNumber) {
    const count = await mongoose.model('Order').countDocuments();
    this.orderNumber = `MA${String(count + 1).padStart(5, '0')}`;
  }
  next();
});

orderSchema.index({ customer: 1, createdAt: -1 });
orderSchema.index({ branch: 1, status: 1 });
orderSchema.index({ assignedDelivery: 1, status: 1 });

export default mongoose.model('Order', orderSchema);
