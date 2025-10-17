import express from "express";
import { authorizeRoles, authUser } from "../middleware/auth.js";
import { logActivity } from "../middleware/activityLogger.js";
import { cancelOrder, createOrder, getAllOrders, getOrderById, getUserOrders, updateOrderStatus } from "../controllers/orderController.js"


const orderRouter = express.Router();

// Create new order
orderRouter.post("/",authUser,logActivity("Create Order"),createOrder);

// Get user's orders
orderRouter.get("/my-orders",authUser,logActivity("Get User Orders"),getUserOrders);

// Get single order by ID or order number
orderRouter.get("/:id",authUser,logActivity("Get Order By ID"),getOrderById);

// Cancel order (by user)
orderRouter.post("/:orderId/cancel",authUser,logActivity("Cancel Order"),cancelOrder);

// ==========================
// Admin Routes
// ==========================

// Get all orders
orderRouter.get("/",authUser,authorizeRoles("admin"),logActivity("Get All Orders"),getAllOrders);

// Update order status
orderRouter.put("/:orderId/status",authUser,authorizeRoles("admin"),logActivity("Update Order Status"),updateOrderStatus);

export default orderRouter;
