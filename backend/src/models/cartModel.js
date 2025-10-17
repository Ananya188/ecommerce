import mongoose from "mongoose";

const cartItemSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: [0, "Price cannot be negative"],
    },
    // 🟢 Added optional discountPrice (to match Product model)
    discountPrice: {
      type: Number,
      min: [0, "Discount price cannot be negative"],
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, "Quantity must be at least 1"],
      validate: {
        validator: Number.isInteger,
        message: "Quantity must be an integer value",
      },
    },
    image: {
      type: String,
      trim: true,
    },
    variant: {
      color: { type: String, trim: true },
      size: { type: String, trim: true },
    },
    // 🟢 Added unit and productType for groceries and category consistency
    unit: {
      type: String,
      trim: true,
    },
    productType: {
      type: String,
      enum: ["clothing", "grocery", "accessory", "home", "other"],
      default: "other",
    },
  },
  { _id: false }
);

const cartSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true,
      default: null, // supports guest carts
    },
    // 🟢 Added sessionId (fixes validation issue)
    sessionId: {
      type: String,
      index: true,
      sparse: true,
    },
    items: {
      type: [cartItemSchema],
      default: [],
      validate: {
        validator: function (v) {
          return Array.isArray(v);
        },
        message: "Items must be an array.",
      },
    },
    totalPrice: {
      type: Number,
      required: true,
      min: [0, "Total price cannot be negative"],
      default: 0,
    },
    // 🟢 Added totalDiscount field for clarity and future use
    totalDiscount: {
      type: Number,
      required: true,
      min: [0, "Total discount cannot be negative"],
      default: 0,
    },
    totalItems: {
      type: Number,
      required: true,
      min: [0, "Total items cannot be negative"],
      default: 0,
    },
    currency: {
      type: String,
      default: "INR",
      enum: ["INR", "USD", "EUR"],
    },
    status: {
      type: String,
      enum: ["active", "converted", "abandoned"],
      default: "active",
    },
    expiresAt: {
      type: Date,
      default: () => Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
      index: { expires: "7d" }, // MongoDB TTL index
    },
  },
  { timestamps: true }
);

// ✅ Ensure either userId or sessionId exists
cartSchema.pre("validate", function (next) {
  if (!this.userId && !this.sessionId) {
    return next(new Error("Either userId or sessionId must be provided"));
  }
  next();
});

// ✅ Calculate totals before saving (fixed discount logic)
cartSchema.pre("save", function (next) {
  if (this.items.length > 0) {
    this.totalItems = this.items.reduce((sum, item) => sum + item.quantity, 0);

    let totalPrice = 0;
    let totalDiscount = 0;

    this.items.forEach((item) => {
      const itemTotal = item.price * item.quantity;
      const discount = item.discountPrice
        ? (item.price - item.discountPrice) * item.quantity
        : 0;

      totalPrice += itemTotal - discount;
      totalDiscount += discount;
    });

    this.totalPrice = totalPrice;
    this.totalDiscount = totalDiscount;
  } else {
    this.totalItems = 0;
    this.totalPrice = 0;
    this.totalDiscount = 0;
  }
  next();
});

// ✅ Index for faster retrieval
cartSchema.index({ userId: 1, sessionId: 1 }, { unique: true, sparse: true });

// ✅ Clean JSON response
cartSchema.set("toJSON", {
  transform: (_, ret) => {
    delete ret.__v;
    return ret;
  },
});

const Cart = mongoose.model("Cart", cartSchema);

export default Cart;
