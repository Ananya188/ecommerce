import mongoose from "mongoose";

const { Schema, model } = mongoose;

const productSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      minlength: [2, "Product name too short"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
    },
    discountPrice: {
      type: Number,
      min: [0, "Discount price cannot be negative"],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    subcategory: {
      type: mongoose.Schema.Types.ObjectId,
      required: false,
    },
    brand: {
      type: String,
      trim: true,
    },
    size: [
      {
        type: String,
        trim: true,
      },
    ],
    images: [
      {
        url: { type: String, required: true },
        alt: { type: String, trim: true },
      },
    ],
    sku: {
      type: String,
      required: [true, "SKU is required"],
      unique: true,
      trim: true,
    },
    stock: {
      type: Number,
      default: 0,
      min: [0, "Stock cannot be negative"],
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isBestseller: {
      type: Boolean,
      default: false,
    },

    // 🟢 NEW: To support multiple product types (clothing, grocery, accessories)
    productType: {
      type: String,
      enum: ["clothing", "grocery", "accessory", "home", "other"],
      default: "other",
    },

    // 🟢 NEW: For grocery items (e.g., 1kg rice, 500ml oil)
    unit: {
      type: String,
      trim: true, // e.g., "kg", "g", "L", "ml", "pcs"
    },
    weight: {
      type: Number, // numeric value, e.g., 1 for 1kg
      min: [0, "Weight cannot be negative"],
    },

    // 🟢 NEW: Expiry date for perishable goods
    expiryDate: {
      type: Date,
    },

    // 🟢 NEW: Material or fabric for non-clothing items like bedsheet, bag, jacket
    material: {
      type: String,
      trim: true, // e.g., "cotton", "polyester", "leather"
    },

    // 🟢 NEW: Generic attributes for flexible specs (optional key-value pair)
    attributes: {
      type: Map,
      of: String,
      default: {},
    },
  },
  { timestamps: true }
);

// Full-text search
productSchema.index({ name: "text", description: "text", brand: "text" });

const Product = model("Product", productSchema);
export default Product;
