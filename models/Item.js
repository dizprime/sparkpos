import mongoose from 'mongoose';

const ItemSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    code: {
      type: String,
      required: true,
      trim: true,
    },
    name: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    category: {
      type: String,
      default: 'Uncategorized',
      trim: true,
    },
    unit: {
      type: String,
      trim: true,
    },
    price: {
      type: Number,
      default: 0,
    },
    priceInclusive: {
      type: Number,
      default: 0,
    },
    cost: {
      type: Number,
      default: 0,
    },
    quantityOnHand: {
      type: Number,
      default: 0,
    },
    minStock: {
      type: Number,
      default: 5,
    },
    active: {
      type: Boolean,
      default: true,
    },
    notes: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

ItemSchema.index({ user: 1, code: 1 });
ItemSchema.index({ user: 1, description: 1 });

export default mongoose.models.Item || mongoose.model('Item', ItemSchema);
