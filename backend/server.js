import express from "express";
import cors from "cors";
import 'dotenv/config'
import connectDB from "./src/config/mongodb.js";
import connectCloudinary from "./src/config/cloudinary.js";
import userRouter from "./src/routers/userRouter.js";

import morganLogger from "./src/middleware/morganLogger.js";
import logger from "./src/config/logger.js";
import { errorHandle } from "./src/middleware/errorHandler.js";
import cartRouter from "./src/routers/cartRouter.js";
import productRouter from "./src/routers/productRouter.js";

import adminRouter from "./src/routers/adminRouter.js";
import categoryRouter from "./src/routers/categoryRouter.js";
import reviewRouter from "./src/routers/reviewsRouter.js";
import orderRouter from "./src/routers/orderRouter.js";




// App Config
const app = express();
const port = process.env.PORT || 4000;
connectDB();
connectCloudinary();


// middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
// Use Morgan + Winston logger
app.use(morganLogger);


// Admin endpoints
app.use('/api/admin',adminRouter)

// api endpoints

app.use('/api/users',userRouter)
app.use('/api/product',productRouter);
app.use('/api/cart',cartRouter);
app.use('/api/category',categoryRouter)
app.use('/api/reviews',reviewRouter)
app.use('/api/order',orderRouter)

// Example routes
app.get("/",(req,res)=>{
    logger.info("Home route accessed")
      res.send("Welcome to the E-Commerce API 🚀");
})

app.use(errorHandle)

app.listen(port,()=>{
    logger.info(`🚀 Server running on http://localhost:${port}`);
})

