import express from "express";
import { authUser } from "../middleware/auth.js";
import { getUserOrders, keyRazopay, placeOrder, razorpayPayment, verifyRazorpayPayment} from "../controllers/orderController.js";


const orderRouter = express.Router();

orderRouter.post("/place", authUser, placeOrder);
orderRouter.get("/myorders",authUser,getUserOrders)
orderRouter.post("/razorpay", authUser, razorpayPayment);
orderRouter.get("/key",authUser,keyRazopay)
orderRouter.post("/verify-razorpay",authUser,verifyRazorpayPayment);

export default orderRouter;
