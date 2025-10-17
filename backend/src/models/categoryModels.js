import mongoose from 'mongoose';
const { Schema, model } = mongoose;

// 🧩 Subcategory Schema (embedded)
const SubCategorySchema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Subcategory name is required'],
      trim: true,
      minlength: [2, 'Subcategory name too short'],
      maxlength: [100, 'Subcategory name too long'],
    },
    slug: {
      type: String,
      trim: true,
      lowercase: true,
      index: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// 🧠 Generate slug automatically for subcategories
SubCategorySchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = this.name
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^\w-]+/g, '');
  }
  next();
});

// 🧩 Main Category Schema (embeds subcategories)
const CategorySchema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      trim: true,
      minlength: [2, 'Category name too short'],
      maxlength: [100, 'Category name too long'],
    },
    slug: {
      type: String,
      trim: true,
      lowercase: true,
      index: true,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    // 👇 Array of subcategories (embedded)
    subcategories: [SubCategorySchema],
  },
  {
    timestamps: true,
  }
);

// 🧠 Auto slug for main category
CategorySchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = this.name
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^\w-]+/g, '');
  }
  next();
});

// 🔍 Index for searching
CategorySchema.index(
  { name: 'text', description: 'text', 'subcategories.name': 'text' },
  { weights: { name: 5, description: 2, 'subcategories.name': 3 } }
);

const Category = model('Category', CategorySchema);
export default Category;
