import mongoose from 'mongoose';

const billSchema = new mongoose.Schema({
  billNumber: { type: String, unique: true },
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  branch: { type: mongoose.Schema.Types.ObjectId, ref: 'Branch', required: true },
  companyName: { type: String, default: 'MA Cake Platform' },
  branchName: String,
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    name: String,
    price: Number,
    quantity: Number,
    total: Number,
  }],
  subtotal: Number,
  tax: Number,
  deliveryCharge: Number,
  discount: Number,
  total: Number,
  paymentMethod: String,
  paymentStatus: { type: String, enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending' },
  billingDate: { type: Date, default: Date.now },
  status: { type: String, enum: ['draft', 'issued', 'cancelled', 'paid'], default: 'issued' },
}, {
  timestamps: true,
});

billSchema.pre('save', async function (next) {
  if (!this.billNumber) {
    const count = await mongoose.model('Bill').countDocuments();
    this.billNumber = `BILL${String(count + 1).padStart(5, '0')}`;
  }
  next();
});

export default mongoose.model('Bill', billSchema);
