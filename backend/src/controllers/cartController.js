import logger from "../config/logger.js";
import Cart from "../models/cartModel.js";
import Product from "../models/productModel.js";
import { cartSummary, findCart } from "../utils/cartHelper.js";

// add products to user cart
export const addToCart = async (req, res) => {
  try {
    const { products } = req.body;
    const userId = req.user;
    const sessionId = req.sessionId;

    if (!products || !Array.isArray(products) || products.length === 0) {
      return res.status(400).json({ message: "Products array is required" });
    }

    let cart = await findCart(userId, sessionId);
    if (!cart) {
      cart = new Cart({ userId: userId || null, sessionId: sessionId || null, items: [] });
      logger.info(`New cart created | user: ${userId || sessionId}`);
    }

    for (const p of products) {
      const { productId, quantity = 1, variant } = p;

      if (!productId) {
        logger.warn(`Skipped invalid product without productId | user: ${userId || sessionId}`);
        continue;
      }

      const product = await Product.findById(productId);
      if (!product) {
        logger.warn(`Skipped product not found | user: ${userId || sessionId} | product: ${productId}`);
        continue;
      }

      // Check if the product + variant already exists
      const existingItem = cart.items.find(
        (item) =>
          item.productId.toString() === productId &&
          item.variant?.size === variant?.size &&
          item.variant?.color === variant?.color
      );

      if (existingItem) {
        existingItem.quantity += quantity;
        logger.info(`Cart item quantity updated | user: ${userId || sessionId} | product: ${productId} | quantity: ${existingItem.quantity}`);
      } else {
        cart.items.push({
          productId,
          name: product.name,
          price: product.price,
          discountPrice: product.discountPrice || null,
          quantity,
          image: product.images?.[0]?.url || "",
          variant: variant || {},
          unit: product.unit || null,
          productType: product.productType || "other",
        });
        logger.info(`Item added to cart | user: ${userId || sessionId} | product: ${productId} | quantity: ${quantity}`);
      }
    }

    await cart.save();
    logger.info(`✅ Cart updated | user: ${userId || sessionId} | ${cartSummary(cart)}`);

    res.status(200).json({ message: "Products added to cart", cart });
  } catch (error) {
    logger.error(`Add to cart failed | user: ${req.userId || req.sessionId} | error: ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};

// update products in user cart
export const updateCart = async (req, res) => {
  try {
    const { productId, quantity, variant } = req.body;
    const userId = req.userId;
    const sessionId = req.sessionId;

    let cart = await findCart(userId, sessionId);
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    const item = cart.items.find(
      (i) =>
        i.productId.toString() === productId &&
        i.variant?.color === variant?.color &&
        i.variant?.size === variant?.size
    );

    if (!item) return res.status(404).json({ message: "Item not found in cart" });

    if (quantity <= 0) {
      cart.items = cart.items.filter(
        (i) =>
          !(
            i.productId.toString() === productId &&
            i.variant?.color === variant?.color &&
            i.variant?.size === variant?.size
          )
      );
      logger.info(`Cart item removed due to zero quantity | user: ${userId || sessionId} | product: ${productId}`);
    } else {
      item.quantity = quantity;
      logger.info(`Cart item quantity updated | user: ${userId || sessionId} | product: ${productId} | quantity: ${quantity}`);
    }

    await cart.save();
    res.status(200).json({ message: "Cart updated", cart });
  } catch (error) {
    logger.error(`Update cart failed | user: ${req.userId || req.sessionId} | error: ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};

// remove item from cart
export const removeCartItem = async (req, res) => {
  try {
    const { productId, variant } = req.body;
    const userId = req.userId;
    const sessionId = req.sessionId;

    let cart = await findCart(userId, sessionId);
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    const item = cart.items.find(
      (i) =>
        i.productId.toString() === productId &&
        i.variant?.color === variant?.color &&
        i.variant?.size === variant?.size
    );
    if (!item) return res.status(404).json({ message: "Item not found in cart" });

    cart.items = cart.items.filter(
      (i) =>
        !(
          i.productId.toString() === productId &&
          i.variant?.color === variant?.color &&
          i.variant?.size === variant?.size
        )
    );

    await cart.save();
    logger.info(`❌ Item removed | user: ${userId || sessionId} | product: ${item.name}`);
    logger.info(`✅ Cart updated | user: ${userId || sessionId} | ${cartSummary(cart)}`);

    res.status(200).json({ message: "Item removed", cart });
  } catch (error) {
    logger.error(`❌ Remove item failed | user: ${req.userId || req.sessionId} | error: ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};

// get user cart data
export const getUserCart = async (req, res) => {
  try {
    const userId = req.userId;
    const sessionId = req.sessionId;

    const cart = await findCart(userId, sessionId);
    if (!cart) {
      logger.info(`🛒 Cart fetched (empty) | user: ${userId || sessionId}`);
      return res.status(200).json({ message: "Cart is empty", cart: null });
    }

    logger.info(`📦 Cart fetched | user: ${userId || sessionId} | ${cartSummary(cart)}`);
    res.status(200).json({ cart });
  } catch (error) {
    logger.error(`❌ Get cart failed | user: ${req.userId || req.sessionId} | error: ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};

// clear cart
export const clearCart = async (req, res) => {
  try {
    const userId = req.userId;
    const sessionId = req.sessionId;

    let cart = await findCart(userId, sessionId);
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    cart.items = [];
    await cart.save();

    logger.info(`🧹 Cart cleared | user: ${userId || sessionId}`);
    res.status(200).json({ message: "Cart cleared", cart });
  } catch (error) {
    logger.error(`❌ Clear cart failed | user: ${req.userId || req.sessionId} | error: ${error.message}`);
    res.status(500).json({ message: error.message });
  }
};
