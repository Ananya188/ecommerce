import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    method: {
      type: String,
      enum: ["razorpay", "stripe", "card", "upi", "cod", "netbanking"],
      required: true,
    },
    provider: {
      type: String,
      enum: ["Razorpay", "Stripe", "Manual", "None"],
      default: "None",
    },
    transactionId: {
      type: String,
      unique: true,
      sparse: true, // allows multiple nulls
      index: true,
    },
    status: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending",
      index: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: "INR",
    },
    paidAt: {
      type: Date,
    },
    refundId: {
      type: String,
      default: null,
    },
    paymentGatewayResponse: {
      type: Object,
      default: {},
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

// 🕒 Automatically set `paidAt` when status changes to "paid"
paymentSchema.pre("save", function (next) {
  if (this.isModified("status") && this.status === "paid") {
    this.paidAt = new Date();
  }
  next();
});

// 📦 Compound index for analytics and fast queries
paymentSchema.index({ orderId: 1, status: 1 });
paymentSchema.index({ userId: 1, createdAt: -1 });

const Payment = mongoose.models.Payment || mongoose.model("Payment", paymentSchema);
export default Payment;
