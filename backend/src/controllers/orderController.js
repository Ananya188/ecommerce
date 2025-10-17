import mongoose from "mongoose";
import Order from "../models/orderModels.js";
import Product from "../models/productModel.js";
import Payment from "../models/paymentModel.js";
import logger from "../config/logger.js";
 // ✅ Import Winston

// ===============================
// 🛒 CREATE NEW ORDER
// ===============================
export const createOrder = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { items, shippingAddress, billingAddress, payment, tax, shippingFee, discount, couponCode } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "Order must contain at least one item" });
    }

    const subtotal = items.reduce((acc, item) => acc + item.subtotal, 0);
    const total = subtotal + (tax || 0) + (shippingFee || 0) - (discount || 0);

    const order = await Order.create([{
      user: req.user._id,
      items,
      shippingAddress,
      billingAddress,
      payment,
      subtotal,
      tax,
      shippingFee,
      discount,
      total,
      couponCode,
      isPaid: false,
      status: { stage: "pending" }
    }], { session });

    for (const item of items) {
      const product = await Product.findById(item.product).session(session);
      if (!product) throw new Error(`Product not found: ${item.name}`);
      if (product.stock < item.quantity) throw new Error(`Insufficient stock for: ${item.name}`);

      product.stock -= item.quantity;
      await product.save({ session });
    }

    if (payment) {
      await Payment.findByIdAndUpdate(payment, { status: "initiated" }, { session });
    }

    await session.commitTransaction();
    session.endSession();

    logger.info(`Order created successfully: ${order[0].orderNumber}`);
    res.status(201).json({ success: true, message: "Order created successfully", order: order[0] });

  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    logger.error(`Create Order Error: ${error.message}`);
    res.status(500).json({ success: false, message: "Failed to create order", error: error.message });
  }
};

// ===============================
// 📦 GET ALL ORDERS (ADMIN)
// ===============================
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .populate("items.product", "name price image")
      .sort({ createdAt: -1 });

    logger.info(`Fetched all orders (count: ${orders.length})`);
    res.status(200).json({ success: true, count: orders.length, orders });
  } catch (error) {
    logger.error(`Get All Orders Error: ${error.message}`);
    res.status(500).json({ success: false, message: "Failed to fetch orders", error: error.message });
  }
};

// ===============================
// 👤 GET USER’S ORDERS
// ===============================
export const getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate("items.product", "name price image")
      .sort({ createdAt: -1 });

    logger.info(`User ${req.user._id} fetched their orders (count: ${orders.length})`);
    res.status(200).json({ success: true, count: orders.length, orders });
  } catch (error) {
    logger.error(`Get User Orders Error: ${error.message}`);
    res.status(500).json({ success: false, message: "Failed to fetch your orders", error: error.message });
  }
};

// ===============================
// 🔍 GET SINGLE ORDER BY ID OR NUMBER
// ===============================
export const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findOne({ $or: [{ _id: id }, { orderNumber: id }] })
      .populate("user", "name email")
      .populate("items.product", "name price image");

    if (!order) {
      logger.warn(`Order not found: ${id}`);
      return res.status(404).json({ message: "Order not found" });
    }

    logger.info(`Fetched order: ${order.orderNumber}`);
    res.status(200).json({ success: true, order });
  } catch (error) {
    logger.error(`Get Order Error: ${error.message}`);
    res.status(500).json({ success: false, message: "Error fetching order", error: error.message });
  }
};

// ===============================
// 🔄 UPDATE ORDER STATUS (ADMIN)
// ===============================
export const updateOrderStatus = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { orderId } = req.params;
    const { stage, note } = req.body;
    const allowedStages = ["pending","confirmed","processing","shipped","delivered","cancelled","returned"];
    if (!allowedStages.includes(stage)) return res.status(400).json({ message: "Invalid status stage" });

    const order = await Order.findById(orderId).session(session);
    if (!order) return res.status(404).json({ message: "Order not found" });

    order.status = { stage, updatedAt: Date.now(), note };
    if (stage === "delivered") {
      order.isDelivered = true;
      order.deliveredAt = Date.now();
    }
    if (stage === "cancelled") {
      order.cancelledAt = Date.now();
      for (const item of order.items) {
        const product = await Product.findById(item.product).session(session);
        if (product) {
          product.stock += item.quantity;
          await product.save({ session });
        }
      }
    }

    await order.save({ session });
    await session.commitTransaction();
    session.endSession();

    logger.info(`Order ${order.orderNumber} status updated to ${stage}`);
    res.status(200).json({ success: true, message: "Order status updated", order });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    logger.error(`Update Order Status Error: ${error.message}`);
    res.status(500).json({ success: false, message: "Failed to update order status", error: error.message });
  }
};

// ===============================
// ❌ CANCEL ORDER (USER)
// ===============================
export const cancelOrder = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { orderId } = req.params;
    const order = await Order.findById(orderId).session(session);
    if (!order) return res.status(404).json({ message: "Order not found" });

    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to cancel this order" });
    }

    if (["shipped", "delivered"].includes(order.status.stage)) {
      return res.status(400).json({ message: "Cannot cancel shipped/delivered orders" });
    }

    order.status = { stage: "cancelled", updatedAt: Date.now(), note: "Cancelled by user" };
    order.cancelledAt = Date.now();

    for (const item of order.items) {
      const product = await Product.findById(item.product).session(session);
      if (product) {
        product.stock += item.quantity;
        await product.save({ session });
      }
    }

    await order.save({ session });
    await session.commitTransaction();
    session.endSession();

    logger.info(`Order ${order.orderNumber} cancelled by user ${req.user._id}`);
    res.status(200).json({ success: true, message: "Order cancelled successfully", order });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    logger.error(`Cancel Order Error: ${error.message}`);
    res.status(500).json({ success: false, message: "Failed to cancel order", error: error.message });
  }
};
