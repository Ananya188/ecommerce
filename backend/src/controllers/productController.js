import { v2 as cloudinary } from "cloudinary";
import mongoose from "mongoose";
import logger from "../config/logger.js";
import Product from "../models/productModel.js";
import Category from "../models/categoryModels.js";

/**
 * @desc Add a new product
 * @route POST /api/products
 * @access Admin
 */
export const addProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      category,
      subcategory,
      brand,
      size,
      discountPrice,
      stock,
      isFeatured,
      isBestseller,
      sku,
      productType,
      unit,
      weight,
      expiryDate,
      material,
      attributes,
    } = req.body;

    // 🧠 Validate required fields
    if (!name || !price || !category) {
      logger.warn("Missing required product fields");
      return res
        .status(400)
        .json({ success: false, message: "Name, price, and category are required" });
    }

    // 🔍 Find category by ID or name
    let categoryDoc;
    if (mongoose.Types.ObjectId.isValid(category)) {
      categoryDoc = await Category.findById(category);
    } else {
      categoryDoc = await Category.findOne({ name: category });
    }

    if (!categoryDoc) {
      return res
        .status(400)
        .json({ success: false, message: `Category '${category}' not found` });
    }

    // 🔍 Handle subcategory lookup
    let subcategoryId = null;
    if (subcategory) {
      const sub = categoryDoc.subcategories.find(
        (s) =>
          s.name.toLowerCase() === subcategory.toLowerCase() ||
          s.slug === subcategory.toLowerCase()
      );
      if (sub) {
        subcategoryId = sub._id;
      } else {
        logger.warn(`Subcategory '${subcategory}' not found inside category '${categoryDoc.name}'`);
      }
    }

    // 🖼️ Handle Cloudinary image uploads
    const files = req.files ? Object.values(req.files).flat() : [];
    const imageUrls = await Promise.all(
      files.map(async (file) => {
        const result = await cloudinary.uploader.upload(file.path, {
          resource_type: "image",
        });
        return { url: result.secure_url, alt: file.originalname || name };
      })
    );

    // 🧠 Build product data
    const productData = {
      name,
      description,
      price: Number(price),
      discountPrice: discountPrice ? Number(discountPrice) : undefined,
      category: categoryDoc._id,
      subcategory: subcategoryId,
      brand,
      stock: stock ? Number(stock) : 0,
      isFeatured: isFeatured === "true" || isFeatured === true,
      isBestseller: isBestseller === "true" || isBestseller === true,
      size: size ? (typeof size === "string" ? JSON.parse(size) : size) : [],
      images: imageUrls,
      sku: sku || `SKU-${Date.now()}`,

      // 🆕 Added fields for grocery / other product types
      productType: productType || "other",
      unit: unit?.trim(),
      weight: weight ? Number(weight) : undefined,
      expiryDate: expiryDate ? new Date(expiryDate) : undefined,
      material: material?.trim(),
      attributes:
        typeof attributes === "string" ? JSON.parse(attributes) : attributes || {},
    };

    // 🏗️ Create product
    const product = await Product.create(productData);

    logger.info(`✅ Product created: ${product.name} (${product._id})`);
    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    logger.error(`❌ Error creating product: ${error.message}`, { stack: error.stack });
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

/**
 * @desc Get all products
 * @route GET /api/products
 * @access Public
 */
export const listProducts = async (req, res) => {
  try {
    const {
      search,
      category,
      subcategory,
      brand,
      minPrice,
      maxPrice,
      productType,
      sortBy = "createdAt",
      order = "desc",
      page = 1,
      limit = 10,
      all = false,
    } = req.query;

    const query = {};

    // 🔍 Text search
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { brand: { $regex: search, $options: "i" } },
      ];
    }

    // 🏷 Category & Subcategory
    if (category) {
      const categoryFilter = mongoose.Types.ObjectId.isValid(category)
        ? { _id: category }
        : { name: new RegExp(`^${category}$`, "i") };

      const match = { ...categoryFilter };
      if (subcategory) {
        match["subcategories"] = {
          $elemMatch: mongoose.Types.ObjectId.isValid(subcategory)
            ? { _id: new mongoose.Types.ObjectId(subcategory) }
            : { name: new RegExp(`^${subcategory}$`, "i") },
        };
      }

      const categoryDoc = await Category.findOne(match, { _id: 1, "subcategories._id": 1 });
      if (categoryDoc) {
        query.category = categoryDoc._id;
        if (subcategory && categoryDoc.subcategories?.length) {
          query.subcategory = categoryDoc.subcategories[0]._id;
        }
      } else {
        return res.status(200).json({
          success: true,
          count: 0,
          total: 0,
          page: 1,
          pages: 1,
          products: [],
        });
      }
    }

    // 🏭 Filter by brand
    if (brand) {
      query.brand = new RegExp(`^${brand}$`, "i");
    }

    // 🧺 Filter by product type (clothing, grocery, accessory, etc.)
    if (productType) {
      query.productType = new RegExp(`^${productType}$`, "i");
    }

    // 💰 Price range
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // 📊 Pagination & Sorting
    const total = await Product.countDocuments(query);
    let productsQuery = Product.find(query)
      .sort({ [sortBy]: order === "asc" ? 1 : -1 })
      .lean();

    if (!all) {
      const skip = (Number(page) - 1) * Number(limit);
      productsQuery = productsQuery.skip(skip).limit(Number(limit));
    }

    const products = await productsQuery;

    return res.status(200).json({
      success: true,
      count: products.length,
      total,
      page: all ? 1 : Number(page),
      pages: all ? 1 : Math.ceil(total / limit),
      products,
    });
  } catch (error) {
    logger.error(`Error listing products: ${error.message}`, { stack: error.stack });
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

/**
 * @desc Get single product details
 * @route GET /api/products/:id
 * @access Public
 */
export const singleProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      logger.warn(`Invalid product ID: ${id}`);
      return res.status(400).json({ success: false, message: "Invalid product ID" });
    }

    const product = await Product.findById(id).populate("category", "name slug subcategories");

    if (!product) {
      logger.warn(`Product not found: ${id}`);
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    let subcategoryData = null;
    if (product.category && product.subcategory) {
      const foundSub = product.category.subcategories?.find(
        (sub) => sub._id.toString() === product.subcategory.toString()
      );
      if (foundSub) {
        subcategoryData = {
          _id: foundSub._id,
          name: foundSub.name,
          slug: foundSub.slug,
        };
      }
    }

    const response = {
      ...product.toObject(),
      category: {
        _id: product.category._id,
        name: product.category.name,
        slug: product.category.slug,
      },
      subcategory: subcategoryData,
    };

    logger.info(`Fetched product: ${product.name}`);
    return res.status(200).json({ success: true, product: response });
  } catch (error) {
    logger.error(`Error fetching product: ${error.message}`, { stack: error.stack });
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

/**
 * @desc Get bestseller products
 * @route GET /api/products/bestsellers
 * @access Public
 */
export const getBestSellers = async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const bestSellers = await Product.find({ isBestseller: true })
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .populate("category", "name slug")
      .lean();

    if (!bestSellers.length) {
      return res.status(404).json({
        success: false,
        message: "No bestseller products found",
      });
    }

    logger.info(`Fetched ${bestSellers.length} bestseller products`);
    return res.status(200).json({
      success: true,
      count: bestSellers.length,
      products: bestSellers,
    });
  } catch (error) {
    logger.error(`Error fetching bestsellers: ${error.message}`, { stack: error.stack });
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

/**
 * @desc Remove a product
 * @route DELETE /api/products/:id
 * @access Admin
 */
export const removeProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      logger.warn(`Invalid product ID for delete: ${id}`);
      return res.status(400).json({ success: false, message: "Invalid product ID" });
    }

    const product = await Product.findByIdAndDelete(id);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    logger.info(`Product deleted: ${id}`);
    return res.status(200).json({ success: true, message: "Product removed successfully" });
  } catch (error) {
    logger.error(`Error deleting product: ${error.message}`, { stack: error.stack });
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};
