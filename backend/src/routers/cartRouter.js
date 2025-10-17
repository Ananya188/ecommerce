import express from "express";
import { authUser } from "../middleware/auth.js";
import { logActivity } from "../middleware/activityLogger.js";
import { addToCart, clearCart, getUserCart, removeCartItem, updateCart } from "../controllers/cartController.js";
import { sessionMiddleware } from "../middleware/sessionMiddleware.js";

const cartRouter = express.Router();


// Get user cart (requires either userId or sessionId)
cartRouter.get("/",
    authUser,
    (req, res, next) => {
        req.queryInfo = { userId: req.query.userId, sessionId: req.query.sessionId };
        next();
    },
    logActivity("Get User Cart"),
    getUserCart
);
// Guest user
cartRouter.post("/add-guest",sessionMiddleware,logActivity("Add as Guest"), addToCart)
// Add item to cart
cartRouter.post("/add",authUser,logActivity("Add To Cart"),addToCart);
// Update cart item quantity
cartRouter.put("/update",sessionMiddleware,authUser,logActivity("Update Cart"),updateCart);
// Remove cart item
cartRouter.delete("/remove",sessionMiddleware,authUser,logActivity("Remove Cart Item"),removeCartItem);
// Clear entire cart
cartRouter.post("/clear",sessionMiddleware,authUser,logActivity("Clear Cart"),clearCart);

export default cartRouter;
