import mongoose from "mongoose";
import { addressSchema } from "./userModel.js";

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  category: { type: mongoose.Schema.Types.ObjectId, ref: "Category" },
  name: { type: String, required: true, trim: true },
  image: { type: String, trim: true },
  price: { type: Number, required: true, min: 0 },
  quantity: { type: Number, required: true, min: 1 },
  subtotal: { type: Number, required: true, min: 0 },
}, { _id: false });

const statusSchema = new mongoose.Schema({
  stage: { type: String, enum: ["pending","confirmed","processing","shipped","delivered","cancelled","returned"], default: "pending" },
  updatedAt: { type: Date, default: Date.now },
  note: { type: String },
}, { _id: false });

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, unique: true, required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  items: { type: [orderItemSchema], required: true },
  shippingAddress: { type: addressSchema, required: true },
  billingAddress: { type: addressSchema, required: true },
  payment: { type: mongoose.Schema.Types.ObjectId, ref: "Payment", required: true },
  status: { type: statusSchema, default: () => ({}) },
  subtotal: { type: Number, required: true, min: 0 },
  tax: { type: Number, default: 0, min: 0 },
  shippingFee: { type: Number, default: 0, min: 0 },
  discount: { type: Number, default: 0, min: 0 },
  total: { type: Number, required: true, min: 0 },
  currency: { type: String, default: "INR" },
  couponCode: { type: String, trim: true },
  isPaid: { type: Boolean, default: false },
  isDelivered: { type: Boolean, default: false },
  deliveredAt: { type: Date },
  cancelledAt: { type: Date },
}, { timestamps: true });

// Auto-generate orderNumber
orderSchema.pre("save", function(next) {
  if (!this.orderNumber) {
    const datePart = new Date().toISOString().slice(0,10).replace(/-/g, "");
    const randomPart = Math.floor(1000 + Math.random() * 9000);
    this.orderNumber = `ORD-${datePart}-${randomPart}`;
  }
  next();
});

// Compute subtotal & total
orderSchema.pre("validate", function(next) {
  if (this.items && this.items.length > 0) {
    this.subtotal = this.items.reduce((acc, item) => acc + item.subtotal, 0);
    this.total = this.subtotal + (this.tax || 0) + (this.shippingFee || 0) - (this.discount || 0);
  }
  next();
});

orderSchema.index({ user: 1 });
orderSchema.index({ orderNumber: 1 });
orderSchema.index({ "status.stage": 1 });
orderSchema.index({ createdAt: -1 });

const Order = mongoose.models.Order || mongoose.model("Order", orderSchema);
export default Order;
