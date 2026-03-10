import mongoose from 'mongoose';

const branchSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  branchCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
  location: { type: String, required: true },
  address: {
    line1: String,
    city: String,
    state: String,
    pincode: String,
    lat: Number,
    lng: Number,
  },
  phone: { type: String, required: true },
  email: { type: String, required: true, lowercase: true },
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  isActive: { type: Boolean, default: true },
  image: { type: String, default: null },
  openingTime: { type: String, default: '08:00' },
  closingTime: { type: String, default: '22:00' },
  deliveryRadius: { type: Number, default: 10 }, // km
  minOrderAmount: { type: Number, default: 200 },
  deliveryCharge: { type: Number, default: 50 },
  taxPercent: { type: Number, default: 5 },
  description: String,

  // Stats (cached)
  totalOrders: { type: Number, default: 0 },
  totalRevenue: { type: Number, default: 0 },
  totalEmployees: { type: Number, default: 0 },
  rating: { type: Number, default: 0 },
  totalReviews: { type: Number, default: 0 },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
});

branchSchema.virtual('admin', {
  ref: 'User',
  localField: 'adminId',
  foreignField: '_id',
  justOne: true,
});

branchSchema.virtual('isOpen').get(function () {
  const now = new Date();
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const currentTime = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  return currentTime >= this.openingTime && currentTime <= this.closingTime;
});

export default mongoose.model('Branch', branchSchema);
