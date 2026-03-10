import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const ROLES = ['super_admin', 'branch_admin', 'baker', 'counter_staff', 'packaging_staff', 'delivery', 'customer'];

const addressSchema = new mongoose.Schema({
  label: { type: String, enum: ['Home', 'Work', 'Hotel', 'Other'], default: 'Home' },
  fullName: String,
  phone: String,
  line1: { type: String, required: true },
  line2: String,
  city: { type: String, required: true },
  state: { type: String, required: true },
  pincode: { type: String, required: true },
  isDefault: { type: Boolean, default: false },
});

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, trim: true },
  password: { type: String, required: true, minlength: 6 },
  role: { type: String, enum: ROLES, default: 'customer' },
  branchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Branch', default: null },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  avatar: { type: String, default: null },
  isActive: { type: Boolean, default: true },
  isEmailVerified: { type: Boolean, default: false },

  // Customer specific
  addresses: [addressSchema],
  walletPoints: { type: Number, default: 0 },
  totalOrders: { type: Number, default: 0 },
  preferredBranch: { type: mongoose.Schema.Types.ObjectId, ref: 'Branch', default: null },

  // Delivery partner specific
  vehicleType: String,
  vehicleNumber: String,
  isOnline: { type: Boolean, default: false },
  currentLocation: {
    lat: Number,
    lng: Number,
  },

  // Auth
  resetPasswordToken: String,
  resetPasswordExpire: Date,
  lastLogin: Date,
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Remove password from JSON output
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.resetPasswordToken;
  delete obj.resetPasswordExpire;
  return obj;
};

// Virtual: display role
userSchema.virtual('roleDisplay').get(function () {
  const map = {
    super_admin: 'Super Admin',
    branch_admin: 'Branch Admin',
    baker: 'Baker',
    counter_staff: 'Counter Staff',
    packaging_staff: 'Packaging Staff',
    delivery: 'Delivery Partner',
    customer: 'Customer',
  };
  return map[this.role] || this.role;
});

export const ROLES_ENUM = ROLES;
export default mongoose.model('User', userSchema);
