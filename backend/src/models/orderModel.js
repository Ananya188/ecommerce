import mongoose from "mongoose";
import { addressSchema } from "./userModel.js";

const orderSchema = new mongoose.Schema(
  {
    user: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User", 
      required: true 
    },

    items: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
        name: String,
        price: Number,
        quantity: Number,
      },
    ],

    shippingAddress: addressSchema,

    totalAmount: Number,

    paymentMethod: { 
      type: String, 
      enum: ["cod", "Razorpay"], 
    },

    // 🔥 Matches your controller ("Paid")
paymentStatus: { 
  type: String, 
  enum: ["pending", "paid", "failed"], 
  default: "pending" 
},

    // 🔥 Matches your controller ("Delivered", "Processing", etc.)
    orderStatus: { 
      type: String, 
      enum: ["Processing", "Shipped", "Delivered", "Cancelled", "Completed"], 
      default: "Processing" 
    },

    // Razorpay details
    razorpayOrderId: { type: String },
    razorpayPaymentId: { type: String },
    razorpaySignature: { type: String },
  },

  { timestamps: true }
);

const Order = mongoose.model("Order", orderSchema);
export default Order;
