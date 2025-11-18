import mongoose from "mongoose";
import Cart from "../models/cartModel.js";
import Product from "../models/productModel.js";
import logger from "../config/logger.js";

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const getCartIdentifier = (req) => {
  if (req.user && req.user._id) return { user: req.user._id };
  if (req.body.sessionId || req.query.sessionId)
    return { sessionId: req.body.sessionId || req.query.sessionId };
  return null;
};

// -----------------------------
// 🛒 GET CART
// -----------------------------
export const getCart = async (req, res) => {
  try {
    const identifier = getCartIdentifier(req);
    if (!identifier)
      return res.status(400).json({ message: "User or session ID required" });

    const query = identifier.user ? { user: identifier.user } : { sessionId: identifier.sessionId };

    const cart = await Cart.aggregate([
      { $match: query },
      { $unwind: { path: "$items", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "products",
          localField: "items.product",
          foreignField: "_id",
          as: "items.productDetails"
        }
      },
      { $unwind: { path: "$items.productDetails", preserveNullAndEmptyArrays: true } },
      {
        $addFields: {
          "items.subtotal": { $multiply: ["$items.price", "$items.quantity"] }
        }
      },
      {
        $group: {
          _id: "$_id",
          user: { $first: "$user" },
          sessionId: { $first: "$sessionId" },
          items: { $push: "$items" },
          totalQuantity: { $sum: "$items.quantity" },
          totalPrice: { $sum: "$items.subtotal" }
        }
      },
      { $addFields: { grandTotal: "$totalPrice" } }
    ]);

    if (!cart.length)
      return res.status(200).json({ items: [], totalQuantity: 0, totalPrice: 0, grandTotal: 0 });

    logger.info("Cart retrieved", { identifier, totalItems: cart[0].items.length });
    res.json(cart[0]);
  } catch (error) {
    logger.error("getCart error", { error, user: req.user?._id });
    res.status(500).json({ message: "Failed to retrieve cart" });
  }
};

// -----------------------------
// ➕ ADD TO CART
// -----------------------------
// -----------------------------
// ➕ ADD TO CART (Updated)
// -----------------------------
export const addToCart = async (req, res) => {
  try {
    const { items } = req.body; // array of products with { productId, quantity, variantId, size, attributes }
    if (!Array.isArray(items) || items.length === 0)
      return res.status(400).json({ message: "Items array is required" });

    const identifier = getCartIdentifier(req);
    if (!identifier)
      return res.status(400).json({ message: "User or session ID required" });

    let cart = await Cart.findOne(identifier);
    if (!cart) cart = new Cart({ ...identifier, items: [] });

    for (const item of items) {
      const { productId, quantity = 1, size, variantId, attributes = {} } = item;
      if (!isValidObjectId(productId)) continue;
      if (quantity < 1) continue;

      const product = await Product.findById(productId);
      if (!product) continue;

      // 🟢 Determine price based on variant (if provided)
      let finalPrice = product.price;
      let variantInfo = null;

      if (variantId && product.variants?.length > 0) {
        const variant = product.variants.id(variantId) || product.variants.find(v => v._id.toString() === variantId);
        if (variant) {
          finalPrice = variant.price;
          variantInfo = {
            quantity: variant.quantity,
            unit: variant.unit,
            price: variant.price,
          };
        }
      }

      // ✅ Convert size to array if it's passed as a string
      const normalizedSize = Array.isArray(size) ? size : [size];

      // ✅ Find if item with same product, size, variant, and attributes already exists
      const existingItemIndex = cart.items.findIndex(cartItem =>
        cartItem.product.toString() === productId &&
        JSON.stringify(cartItem.size) === JSON.stringify(normalizedSize) &&
        JSON.stringify(cartItem.attributes || {}) === JSON.stringify(attributes || {}) &&
        JSON.stringify(cartItem.variant || {}) === JSON.stringify(variantInfo || {})
      );

      if (existingItemIndex > -1) {
        // 🔁 Update existing item
        cart.items[existingItemIndex].quantity += quantity;
        cart.items[existingItemIndex].subtotal = cart.items[existingItemIndex].price * cart.items[existingItemIndex].quantity;
      } else {
        // ➕ Add new item to cart
        cart.items.push({
          product: product._id,
          name: product.name,
          price: finalPrice,
          size: normalizedSize,
          variant: variantInfo,
          weight: product.weight?.length ? product.weight : undefined,
          attributes,
          quantity,
          subtotal: finalPrice * quantity,
        });
      }
    }

    await cart.save();
    logger.info("Items added to cart", { identifier, count: items.length });
    return getCart(req, res);
  } catch (error) {
    logger.error("addToCart error", { error, user: req.user?._id });
    res.status(500).json({ message: "Failed to add items to cart" });
  }
};

// -----------------------------
// ✏️ UPDATE CART ITEM
// -----------------------------
export const updateCartItem = async (req, res) => {
  try {
    const { items } = req.body;
    const identifier = getCartIdentifier(req);

    if (!identifier)
      return res.status(400).json({ message: "User or session ID required" });

    if (!Array.isArray(items) || items.length === 0)
      return res.status(400).json({ message: "Items array is required" });

    const cart = await Cart.findOne(identifier);
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    for (const update of items) {
      const { productId, quantity, size, attributes = {}, variantId } = update;

      if (!isValidObjectId(productId))
        return res.status(400).json({ message: `Invalid productId: ${productId}` });

      const normalizedSize = Array.isArray(size) ? size : size ? [size] : undefined;

      const itemIndex = cart.items.findIndex(cartItem =>
        cartItem.product.toString() === productId &&
        (normalizedSize === undefined || JSON.stringify(cartItem.size) === JSON.stringify(normalizedSize)) &&
        JSON.stringify(cartItem.attributes || {}) === JSON.stringify(attributes || {})
      );

      if (itemIndex === -1)
        return res.status(404).json({ message: `Item not found for productId: ${productId}` });

      const item = cart.items[itemIndex];
      const product = await Product.findById(productId);
      if (!product) continue;

      // Handle variant if provided
      if (variantId) {
        const variant = product.variants?.id(variantId) || product.variants?.find(v => v._id.toString() === variantId);
        if (variant) {
          item.variant = {
            quantity: variant.quantity,
            unit: variant.unit,
            price: variant.price,
          };
          item.price = variant.price; // update price to variant price
        }
      }

      // Update quantity, size, attributes
      if (quantity !== undefined) {
        if (quantity < 1)
          return res.status(400).json({ message: "Quantity must be at least 1" });
        item.quantity = quantity;
      }

      if (normalizedSize !== undefined) {
        item.size = normalizedSize;
      }

      if (attributes !== undefined) {
        item.attributes = attributes;
      }

      // Recalculate subtotal based on updated price and quantity
      item.subtotal = item.price * item.quantity;
    }

    await cart.save();
    logger.info("Cart items updated", { identifier });
    return getCart(req, res);
  } catch (error) {
    logger.error("updateCartItem error", { error });
    res.status(500).json({ message: "Failed to update cart items" });
  }
};

// -----------------------------
// ❌ REMOVE CART ITEM
// -----------------------------

export const removeCartItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const identifier = getCartIdentifier(req);
    if (!identifier)
      return res.status(400).json({ message: "User or session ID required" });

    const cart = await Cart.findOne(identifier);
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    console.log("Cart found for user/session:", identifier);

    const item = cart.items.id(itemId);
    if (!item) {
      console.log("Item not found:", itemId);
      return res.status(404).json({ message: "Item not found in cart" });
    }
    const index = cart.items.findIndex(
      (item) => item._id.toString() === itemId.toString()
    );

    if (index === -1)
      return res.status(404).json({ message: "Item not found in cart" });

    cart.items.splice(index, 1); // Remove it manually

    console.log("Removed item:", itemId);

    // Optionally recalculate totals
    cart.totalQuantity = cart.items.reduce((sum, i) => sum + i.quantity, 0);
    cart.totalPrice = cart.items.reduce((sum, i) => sum + i.subtotal, 0);
    cart.grandTotal = cart.totalPrice;

    await cart.save();

    return res.status(200).json({ message: "Item removed successfully", cart });
  } catch (error) {
    console.error("removeCartItem error:", error.message);
    res.status(500).json({ message: "Failed to remove cart item", error: error.message });
  }
};
// -----------------------------
// 🧹 CLEAR CART
// -----------------------------
export const clearCart = async (req, res) => {
  try {
    const identifier = getCartIdentifier(req);
    if (!identifier)
      return res.status(400).json({ message: "User or session ID required" });

    const cart = await Cart.findOne(identifier);
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    cart.items = [];
    await cart.save();
    logger.info("Cart cleared", { identifier });
    res.json({ message: "Cart cleared successfully" });
  } catch (error) {
    logger.error("clearCart error", { error });
    res.status(500).json({ message: "Failed to clear cart" });
  }
};
