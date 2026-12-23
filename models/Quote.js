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

const QuoteSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    customerId: {
      type: String,
      default: '',
    },
    customerName: {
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
    expiryDate: {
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
      enum: ['Draft', 'Sent', 'Accepted', 'Rejected', 'Expired'],
      default: 'Draft',
    },
    lines: {
      type: [LineSchema],
      default: [],
    },
  },
  { timestamps: true }
);

QuoteSchema.index({ user: 1, date: -1 });
QuoteSchema.index({ user: 1, documentNumber: 1 });
QuoteSchema.index({ user: 1, status: 1 });

export default mongoose.models.Quote || mongoose.model('Quote', QuoteSchema);
