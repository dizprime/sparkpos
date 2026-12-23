import mongoose from 'mongoose';

const LineSchema = new mongoose.Schema(
  {
    itemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Item',
      default: null,
    },
    description: {
      type: String,
      trim: true,
    },
    quantity: {
      type: Number,
      default: 1,
    },
    unit: {
      type: String,
      trim: true,
    },
    unitPrice: {
      type: Number,
      default: 0,
    },
    unitPriceInclusive: {
      type: Number,
      default: 0,
    },
    taxPercentage: {
      type: Number,
      default: 0,
    },
    discountPercentage: {
      type: Number,
      default: 0,
    },
    exclusive: {
      type: Number,
      default: 0,
    },
    discount: {
      type: Number,
      default: 0,
    },
    tax: {
      type: Number,
      default: 0,
    },
    total: {
      type: Number,
      default: 0,
    },
    comments: {
      type: String,
      trim: true,
    },
    unitCost: {
      type: Number,
      default: 0,
    },
  },
  { _id: false }
);

const OrderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    supplierId: {
      type: String,
      default: '',
    },
    supplierName: {
      type: String,
      default: '',
      trim: true,
    },
    documentNumber: {
      type: String,
      trim: true,
    },
    reference: {
      type: String,
      trim: true,
    },
    date: {
      type: Date,
      default: Date.now,
    },
    deliveryDate: {
      type: Date,
    },
    inclusive: {
      type: Boolean,
      default: true,
    },
    discountPercentage: {
      type: Number,
      default: 0,
    },
    exclusive: {
      type: Number,
      default: 0,
    },
    tax: {
      type: Number,
      default: 0,
    },
    discount: {
      type: Number,
      default: 0,
    },
    total: {
      type: Number,
      default: 0,
    },
    amountDue: {
      type: Number,
      default: 0,
    },
    message: {
      type: String,
      trim: true,
    },
    printed: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ['Received', 'Pending', 'Partial', 'Cancelled', 'Paid'],
      default: 'Pending',
    },
    lines: {
      type: [LineSchema],
      default: [],
    },
  },
  { timestamps: true }
);

OrderSchema.index({ user: 1, date: -1 });
OrderSchema.index({ user: 1, documentNumber: 1 });
OrderSchema.index({ user: 1, status: 1 });

export default mongoose.models.Order || mongoose.model('Order', OrderSchema);
