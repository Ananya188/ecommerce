import mongoose from "mongoose";
import Razorpay from "razorpay";
import Stripe from "stripe";
import crypto from "crypto";
import Order from "../models/orderModels.js";
import Payment from "../models/paymentModel.js";
import logger from "../config/logger.js";


const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_SECRET,
});

// =====================================
// 💳 GENERIC PAYMENT (COD, MANUAL, etc.)
// =====================================
export const createPayment = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { orderId, userId, method, amount, transactionId, status } = req.body;

    if (!orderId || !userId || !method || !amount) {
      return res.status(400).json({ success: false, message: "Missing required fields" });
    }

    const allowedMethods = ["razorpay", "stripe", "card", "upi", "cod", "netbanking"];
    if (!allowedMethods.includes(method)) {
      return res.status(400).json({ success: false, message: "Invalid payment method" });
    }

    const order = await Order.findById(orderId).session(session);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    if (transactionId) {
      const existingPayment = await Payment.findOne({ transactionId }).session(session);
      if (existingPayment) {
        return res.status(409).json({ success: false, message: "Transaction already exists" });
      }
    }

    const [payment] = await Payment.create(
      [
        {
          orderId,
          userId,
          method,
          provider: method === "razorpay" ? "Razorpay" : method === "stripe" ? "Stripe" : "Manual",
          amount,
          transactionId,
          status: status || (method === "cod" ? "pending" : "paid"),
        },
      ],
      { session }
    );

    // Update order if paid
    if (payment.status === "paid") {
      order.status = "paid";
      await order.save({ session });
    }

    await session.commitTransaction();
    res.status(201).json({ success: true, payment });
  } catch (error) {
    await session.abortTransaction();
    logger.error("Payment creation error: %o", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  } finally {
    session.endSession();
  }
};

// =====================================
// ✅ UPDATE PAYMENT STATUS
// =====================================
export const updatePaymentStatus = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { paymentId } = req.params;
    const { status } = req.body;

    if (!status || !["pending", "paid", "failed", "refunded"].includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status" });
    }

    const payment = await Payment.findById(paymentId).session(session);
    if (!payment) {
      return res.status(404).json({ success: false, message: "Payment not found" });
    }

    payment.status = status;

    if (status === "paid") {
      payment.paidAt = new Date();
      await Order.findByIdAndUpdate(payment.orderId, { status: "paid" }, { session });
    }

    await payment.save({ session });
    await session.commitTransaction();

    res.status(200).json({ success: true, payment });
  } catch (error) {
    await session.abortTransaction();
    logger.error("Payment status update error: %o", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  } finally {
    session.endSession();
  }
};

// =====================================
// 🔍 GET PAYMENT BY ID
// =====================================
export const getPaymentById = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.paymentId)
      .populate("orderId", "status totalAmount")
      .populate("userId", "name email")
      .lean();

    if (!payment) {
      return res.status(404).json({ success: false, message: "Payment not found" });
    }

    res.status(200).json({ success: true, payment });
  } catch (error) {
    logger.error("Get payment error: %o", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// =====================================
// 🪙 RAZORPAY INTEGRATION
// =====================================

// 1️⃣ Create Razorpay Order
export const createRazorpayOrder = async (req, res) => {
  try {
    const { amount, currency = "INR", receipt } = req.body;

    if (!amount) return res.status(400).json({ success: false, message: "Amount is required" });

    const options = { amount: amount * 100, currency, receipt: receipt || `rcpt_${Date.now()}` };
    const order = await razorpay.orders.create(options);

    res.status(200).json({
      success: true,
      orderId: order.id,
      currency: order.currency,
      amount: order.amount,
    });
  } catch (error) {
    logger.error("Razorpay order creation error: %o", error);
    res.status(500).json({ success: false, message: "Error creating Razorpay order" });
  }
};

// 2️⃣ Verify Razorpay Payment
export const verifyRazorpayPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_SECRET)
      .update(body.toString())
      .digest("hex");

    if (expectedSignature === razorpay_signature) {
      res.status(200).json({ success: true, message: "Payment verified successfully" });
    } else {
      res.status(400).json({ success: false, message: "Invalid signature" });
    }
  } catch (error) {
    logger.error("Razorpay verification error: %o", error);
    res.status(500).json({ success: false, message: "Error verifying Razorpay payment" });
  }
};

// =====================================
// 💰 STRIPE INTEGRATION
// =====================================

// 1️⃣ Create Stripe Payment Intent
export const createStripePaymentIntent = async (req, res) => {
  try {
    const { amount, currency = "INR", metadata } = req.body;

    if (!amount) return res.status(400).json({ success: false, message: "Amount is required" });

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency,
      metadata: metadata || {},
      automatic_payment_methods: { enabled: true },
    });

    res.status(200).json({
      success: true,
      clientSecret: paymentIntent.client_secret,
    });
  } catch (error) {
    logger.error("Stripe payment intent error: %o", error);
    res.status(500).json({ success: false, message: "Error creating Stripe payment intent" });
  }
};

// 2️⃣ Stripe Webhook Handler
export const handleStripeWebhook = async (req, res) => {
  const sig = req.headers["stripe-signature"];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    logger.error("Stripe webhook signature verification failed: %o", err);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === "payment_intent.succeeded") {
    const paymentIntent = event.data.object;
    logger.info(`✅ Stripe PaymentIntent succeeded: ${paymentIntent.id}`);
  } else if (event.type === "payment_intent.payment_failed") {
    const paymentIntent = event.data.object;
    logger.warn(`❌ Stripe PaymentIntent failed: ${paymentIntent.id}`);
  }

  res.status(200).json({ received: true });
};
