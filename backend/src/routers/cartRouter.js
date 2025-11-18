import express from "express";
import { authUser } from "../middleware/auth.js";
import { logActivity } from "../middleware/activityLogger.js";
import {
  addToCart,
  clearCart,
  getCart,
  removeCartItem,
  updateCartItem
} from "../controllers/cartController.js";

const cartRouter = express.Router();

// -----------------------------
// 🛒 Get Cart
// -----------------------------
cartRouter.get(
  "/list",
  authUser, 
  logActivity("Get Cart Details"),
  getCart
);

// -----------------------------
// ➕ Add Item to Cart
// -----------------------------
cartRouter.post(
  "/add",
  authUser,
  logActivity("Add To Cart"),
  addToCart
);

// -----------------------------
// ✏️ Update Cart Item
// -----------------------------
cartRouter.put(
  "/update",
  authUser,
  logActivity("Update Cart Item"),
  updateCartItem
);

// -----------------------------
// ❌ Remove Cart Item
// -----------------------------
cartRouter.delete(
  "/remove/:itemId",
  authUser,
  logActivity("Remove Cart Item"),
  removeCartItem
);

// -----------------------------
// 🧹 Clear Entire Cart
// -----------------------------
cartRouter.delete(
  "/clear",
  authUser,
  logActivity("Clear Cart"),
  clearCart
);

export default cartRouter;
