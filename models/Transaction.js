// models/Transaction.js
import mongoose from "mongoose";

const TransactionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  reference: { type: String, required: true, unique: true },
  amount: { type: Number, required: true }, // major units (NGN, ZAR, etc.)
  currency: { type: String, default: "ZAR" },

  status: {
    type: String,
    enum: ["success", "failed", "abandoned", "pending"],
    default: "pending",
  },

  // Card/authorization summary (safe fields only)
  authorization_code: String,
  card_last4: String,
  card_bin: String,
  card_brand: String,
  card_type: String,
  bank: String,
  country_code: String,
  card_reusable: Boolean,

  channel: String,
  gateway_response: String,
  paid_at: Date,

  plan: String,
  customer_email: String,

  // Save raw Paystack response for debugging/audit (safe check required!)
  paystack_response: Object,
}, { timestamps: true });

export default mongoose.models.Transaction || mongoose.model("Transaction", TransactionSchema);
