import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: true,
    trim: true,
  },
  lastName: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  mobileNumber: {
    type: String,
    required: true,
    trim: true,
  },
  telephoneNumber: {
    type: String,
    trim: true,
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
  },
  whereYouFoundUs: {
    type: String,
    enum: ['google', 'facebook', 'twitter', 'linkedin', 'friend', 'advertisement', 'other'],
    required: true,
  },
  country: {
    type: String,
    required: true,
    trim: true,
  },
  paymentPlan: {
    type: String,
    enum: ['free', 'basic', 'premium', 'enterprise'],
    default: 'free',
  },
  isSubscribed: {
    type: Boolean,
    default: false,
  },
  subscriptionExpireDate: {
    type: Date,
    default: null,
  },
  sagePassword: {
    type: String,
    trim: true,
  },
  sageUsername: {
    type: String,
    trim: true,
  },
  role: {
    type: String,
    enum: ['admin', 'cashier', 'manager'],
    default: 'cashier',
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  emailVerified: {
    type: Boolean,
    default: false,
  },
  emailVerificationCode: {
    type: String,
  },
  emailVerificationExpires: {
    type: Date,
  },
  passwordResetCode: {
    type: String,
  },
  passwordResetExpires: {
    type: Date,
  },
  lastLogin: {
    type: Date,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Update the updatedAt field before saving
UserSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for full name
UserSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Ensure virtual fields are serialized
UserSchema.set('toJSON', {
  virtuals: true
});

export default mongoose.models.User || mongoose.model('User', UserSchema);