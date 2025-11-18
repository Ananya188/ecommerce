import crypto from "crypto";
import Razorpay from "razorpay";
import Product from "../models/productModel.js";
import Order from "../models/orderModel.js";


const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_SECRET,
});

// ==============================
// 🧾 COD ORDER
// ==============================
export const placeOrder = async (req, res) => {
  try {
    const { address, items, amount, paymentMethod } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: "No items to order" });
    }

    const newOrder = new Order({
      user: req.user._id,
      items: items.map(i => ({
        product: i.product,    // ✅ FIXED (use real productId)
        name: i.name,
        price: i.price,
        quantity: i.quantity,
        size: i.size || null,   // optional
      })),
      shippingAddress: address,
      totalAmount: amount,
      paymentMethod,
      paymentStatus: "Pending",
      orderStatus: "Processing",
    });

    await newOrder.save();

    // Optional: reduce stock
    for (const item of items) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } }); // ✅ FIXED
    }

    res.json({ success: true, message: "Order placed successfully", order: newOrder });
  } catch (err) {
    console.error("Error placing COD order:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};


// ==============================
// 📦 GET ALL ORDERS OF A USER
// ==============================
export const getUserOrders = async (req, res) => {
  try {
    const userId = req.user._id;

    const orders = await Order.find({ user: userId }) // fetch product details
      .sort({ createdAt: -1 });

    res.json({ success: true, orders });
  } catch (err) {
    console.error("Error fetching user orders:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// ==============================
// 💰 RAZORPAY PAYMENT
// ==============================
export const razorpayPayment = async (req, res) => {
  try {
    const { amount } = req.body;

    const order = await razorpay.orders.create({
      amount: Math.round(amount * 100), // convert to paise
      currency: "INR",
      receipt: "receipt_" + Date.now(),
    });

    res.json({ success: true, order });
  } catch (err) {
    console.error("Razorpay error:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

export const keyRazopay = async (req,res) => {
  res.status(200).json({
    key: process.env.RAZORPAY_KEY_ID
  })
}

// ===============================
// VERIFY RAZORPAY PAYMENT
// ===============================
export const verifyRazorpayPayment = async (req, res) => {
  try {
    const {
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature,
      address,
      items,
      amount,
    } = req.body;

    const sign = razorpay_order_id + "|" + razorpay_payment_id;
    const generated_signature = crypto
      .createHmac("sha256", process.env.RAZORPAY_SECRET)
      .update(sign)
      .digest("hex");

    if (generated_signature !== razorpay_signature) {
      return res.json({ success: false, message: "Invalid Razorpay signature" });
    }

    const newOrder = await Order.create({
      user: req.user._id,
      items: items.map(i => ({
        product: i.product,     // ✅ FIXED
        name: i.name,
        price: i.price,
        quantity: i.quantity,
        size: i.size || null,
      })),
      shippingAddress: address,
      totalAmount: amount,
      paymentMethod: "Razorpay",
      paymentStatus: "paid",
      razorpayPaymentId: razorpay_payment_id,
      razorpayOrderId: razorpay_order_id,
      razorpaySignature: razorpay_signature,
      orderStatus: "Processing",
    });

    res.json({
      success: true,
      message: "Payment verified & order created",
      order: newOrder,
    });

  } catch (err) {
    console.error("Razorpay Verify Error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

