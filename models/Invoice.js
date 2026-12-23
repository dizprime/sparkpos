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

const InvoiceSchema = new mongoose.Schema(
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
    dueDate: {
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
    paymentMethod: {
      type: String,
      trim: true,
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
      enum: ['Paid', 'Pending', 'Partial', 'Overdue', 'Cancelled'],
      default: 'Pending',
    },
    lines: {
      type: [LineSchema],
      default: [],
    },
  },
  { timestamps: true }
);

InvoiceSchema.index({ user: 1, date: -1 });
InvoiceSchema.index({ user: 1, documentNumber: 1 });
InvoiceSchema.index({ user: 1, status: 1 });

export default mongoose.models.Invoice || mongoose.model('Invoice', InvoiceSchema);
