import mongoose from "mongoose";

const { Schema, model } = mongoose;

const cartSchema = new Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    items: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        name: {
          type: String,
          required: true,
        },
        price: {
          type: Number,
          required: true,
        },
        quantity: {
          type: Number,
          default: 1,
          min: [1, "Quantity cannot be less than 1"],
        },
        size: [
          {
            type: String,
            trim: true,
          },
        ],
        unit: {
          type: String, // optional for grocery items
        },
        weight: {
          type: Number, // optional for grocery items
        },
        attributes: {
          type: Map,
          of: String, // store custom attributes like color, fabric, etc.
        },
        subtotal: {
          type: Number, // price * quantity
        },
      },
    ],
    totalQuantity: {
      type: Number,
      default: 0,
    },
    totalPrice: {
      type: Number,
      default: 0,
    },
    grandTotal: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Pre-save hook to calculate totals
cartSchema.pre("save", function (next) {
  let totalQuantity = 0;
  let totalPrice = 0;

  this.items.forEach((item) => {
    totalQuantity += item.quantity;
    totalPrice += item.price * item.quantity;
    item.subtotal = item.price * item.quantity;
  });

  this.totalQuantity = totalQuantity;
  this.totalPrice = totalPrice;
  this.grandTotal = totalPrice;

  next();
});

const Cart = model("Cart", cartSchema);
export default Cart;
