import express from "express";
import rateLimit from "express-rate-limit";
import { authUser } from "../middleware/auth.js";
import { createPayment, createRazorpayOrder, createStripePaymentIntent, getPaymentById, handleStripeWebhook, updatePaymentStatus, verifyRazorpayPayment } from "../controllers/paymentController.js";
import { logActivity } from "../middleware/activityLogger.js";

const paymentRouter = express.Router();

// 🚫 Rate limit to prevent abuse
const paymentLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 10, // limit each IP to 10 requests per minute
  message: { success: false, message: "Too many payment requests, please try again later." },
});

// ================================
// 💳 GENERIC PAYMENT ROUTES
// ================================

// Create a payment (COD, manual, UPI, etc.)
paymentRouter.post("/", authUser, logActivity("Create a Payment"),paymentLimiter, createPayment);

// Update payment status (used by Admin or Webhook)
paymentRouter.put("/:paymentId/status", authUser,logActivity("Update Payment Status") ,updatePaymentStatus);

// Get a payment by ID
paymentRouter.get("/:paymentId", authUser,logActivity("Get Payment By Id") ,getPaymentById);

// ================================
// 🪙 RAZORPAY ROUTES
// ================================

// Create Razorpay order (before payment)
paymentRouter.post("/razorpay/create-order", authUser,logActivity("Create Razorpay Order") ,createRazorpayOrder);

// Verify Razorpay payment (after payment)
paymentRouter.post("/razorpay/verify", authUser,logActivity("Verify Razorpay Payment") ,verifyRazorpayPayment);

// ================================
// 💰 STRIPE ROUTES
// ================================

// Create Stripe payment intent
paymentRouter.post("/stripe/create-intent", authUser,logActivity("Create Stripe Payment") ,createStripePaymentIntent);

// Stripe webhook (⚠️ NO auth, uses signature)
paymentRouter.post(
  "/stripe/webhook",
  express.raw({ type: "application/json" }), logActivity("Handle Stripe Webhook"),// important for Stripe signature validation
  handleStripeWebhook
);

export default paymentRouter;
