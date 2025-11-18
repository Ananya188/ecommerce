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
      category,
      subcategory,
      brand,
      size,
      isFeatured,
      isBestseller,
      sku,
      productType,
      weight,
      expiryDate,
      material,
      attributes,
      variants, // 🆕 now optional
      price, // 🆕 added price field
    } = req.body;

    // 🧠 Validate required fields
    if (!name || !category) {
      return res.status(400).json({
        success: false,
        message: "Name and category are required",
      });
    }

    // 🔍 Validate and parse price if provided
    let parsedPrice = null;
    if (price !== undefined) {
      parsedPrice = Number(price);
      if (isNaN(parsedPrice) || parsedPrice < 0) {
        return res.status(400).json({
          success: false,
          message: "Price must be a positive number",
        });
      }
    }

    // 🔍 Parse and validate variants only if provided
    let parsedVariants = [];
    if (variants) {
      parsedVariants =
        typeof variants === "string" ? JSON.parse(variants) : variants;

      if (!Array.isArray(parsedVariants)) {
        return res.status(400).json({
          success: false,
          message: "Variants must be an array if provided",
        });
      }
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
      if (sub) subcategoryId = sub._id;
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
      category: categoryDoc._id,
      subcategory: subcategoryId,
      brand,
      isFeatured: isFeatured === "true" || isFeatured === true,
      isBestseller: isBestseller === "true" || isBestseller === true,
      size: size ? (typeof size === "string" ? JSON.parse(size) : size) : [],
      images: imageUrls,
      sku: sku || `SKU-${Date.now()}`,
      productType: productType || "other",
      weight: weight ? Number(weight) : undefined,
      expiryDate: expiryDate ? new Date(expiryDate) : undefined,
      material: material?.trim(),
      attributes:
        typeof attributes === "string" ? JSON.parse(attributes) : attributes || {},
    };

    // 🔄 Only include price if provided
    if (parsedPrice !== null) {
      productData.price = parsedPrice;
    }

    // 🔄 Only include variants if provided
    if (parsedVariants.length > 0) {
      productData.variants = parsedVariants;
    }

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
      category,      // can be name or ObjectId
      subcategory,   // can be ObjectId, name, or slug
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

    // 🏷️ Category filter
    if (category) {
      let categoryDoc = null;

      // If category is ObjectId
      if (mongoose.Types.ObjectId.isValid(category)) {
        categoryDoc = await Category.findById(category);
      } else {
        // Otherwise search by name (case-insensitive)
        categoryDoc = await Category.findOne({ name: new RegExp(`^${category}$`, "i") });
      }

      if (!categoryDoc) {
        // No matching category
        return res.status(200).json({
          success: true,
          count: 0,
          total: 0,
          page: 1,
          pages: 1,
          products: [],
        });
      }

      query.category = categoryDoc._id;

      // 🏷️ Subcategory filter (embedded)
      if (subcategory) {
        let matchedSub = null;

        // Check if subcategory param is a valid ObjectId
        if (mongoose.Types.ObjectId.isValid(subcategory)) {
          matchedSub = categoryDoc.subcategories.find(
            (s) => s._id.toString() === subcategory
          );
        }

        // If not found by ID, try matching by name or slug
        if (!matchedSub) {
          matchedSub = categoryDoc.subcategories.find(
            (s) =>
              s.name.toLowerCase() === subcategory.toLowerCase() ||
              s.slug === subcategory.toLowerCase()
          );
        }

        if (matchedSub) {
          query.subcategory = matchedSub._id;
        } else {
          // No matching subcategory → return empty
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
    }

    // 🏭 Brand filter
    if (brand) {
      query.brand = new RegExp(`^${brand}$`, "i");
    }

    // 🧺 Product type filter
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

/**
 * @desc Update an existing product
 * @route PUT /api/products/:id
 * @access Admin
 */
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid product ID" });
    }

    const existingProduct = await Product.findById(id);
    if (!existingProduct) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    const {
      name,
      description,
      category,
      subcategory,
      brand,
      size,
      isFeatured,
      isBestseller,
      sku,
      productType,
      weight,
      expiryDate,
      material,
      attributes,
      variants, // 🆕 added
      removeOldImages,
    } = req.body;

    let updatedFields = {};

    // 🔍 Category & subcategory handling
    if (category) {
      let categoryDoc;
      if (mongoose.Types.ObjectId.isValid(category)) {
        categoryDoc = await Category.findById(category);
      } else {
        categoryDoc = await Category.findOne({ name: new RegExp(`^${category}$`, "i") });
      }
      if (!categoryDoc) {
        return res
          .status(400)
          .json({ success: false, message: `Category '${category}' not found` });
      }
      updatedFields.category = categoryDoc._id;

      if (subcategory) {
        const sub = categoryDoc.subcategories.find(
          (s) =>
            s.name.toLowerCase() === subcategory.toLowerCase() ||
            s.slug === subcategory.toLowerCase() ||
            s._id.toString() === subcategory
        );
        if (sub) updatedFields.subcategory = sub._id;
      }
    }

    // 🖼️ Handle image uploads
    let imageUrls = existingProduct.images || [];
    const files = req.files ? Object.values(req.files).flat() : [];

    if (files.length > 0) {
      const uploadedImages = await Promise.all(
        files.map(async (file) => {
          const result = await cloudinary.uploader.upload(file.path, {
            resource_type: "image",
          });
          return { url: result.secure_url, alt: file.originalname || name };
        })
      );
      imageUrls = [...imageUrls, ...uploadedImages];
    }

    // 🧹 Remove old images if requested
    if (removeOldImages) {
      const removeList = Array.isArray(removeOldImages)
        ? removeOldImages
        : [removeOldImages];
      imageUrls = imageUrls.filter((img) => !removeList.includes(img.url));
    }

    // 🧠 Assign updatable fields
    Object.assign(updatedFields, {
      ...(name && { name }),
      ...(description && { description }),
      ...(brand && { brand }),
      ...(typeof isFeatured !== "undefined" && {
        isFeatured: isFeatured === "true" || isFeatured === true,
      }),
      ...(typeof isBestseller !== "undefined" && {
        isBestseller: isBestseller === "true" || isBestseller === true,
      }),
      ...(sku && { sku }),
      ...(productType && { productType }),
      ...(weight && { weight: Number(weight) }),
      ...(expiryDate && { expiryDate: new Date(expiryDate) }),
      ...(material && { material: material.trim() }),
      ...(size && {
        size: typeof size === "string" ? JSON.parse(size) : size,
      }),
      ...(attributes && {
        attributes:
          typeof attributes === "string" ? JSON.parse(attributes) : attributes,
      }),
      ...(variants && {
        variants:
          typeof variants === "string" ? JSON.parse(variants) : variants,
      }), // 🆕 handle variants update
      images: imageUrls,
    });

    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      { $set: updatedFields },
      { new: true, runValidators: true }
    );

    logger.info(`✅ Product updated: ${updatedProduct.name} (${updatedProduct._id})`);
    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product: updatedProduct,
    });
  } catch (error) {
    logger.error(`❌ Error updating product: ${error.message}`, { stack: error.stack });
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

