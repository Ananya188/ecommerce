import express from "express";
import { logActivity } from "../middleware/activityLogger.js";
import { addProduct, getBestSellers, listProducts, removeProduct, singleProduct, updateProduct } from "../controllers/productController.js";
import { authorizeRoles, authUser } from "../middleware/auth.js";
import upload from "../middleware/multer.js";

const productRouter = express.Router();


// List products with filters, search, pagination
productRouter.get( "/list",
  logActivity("List Products"),
  listProducts
);

// Get bestseller products
productRouter.get("/bestsellers",
  (req, res, next) => {
    req.queryInfo = { limit: req.query.limit || 10 };
    next();
  },
  logActivity("Get Bestsellers"),
  getBestSellers
);

// Get single product
productRouter.get("/:id", logActivity("Get Single Product"), singleProduct);

// ==========================
// Admin Routes
// ==========================

// Add product
productRouter.post(
  "/addProduct",
  authUser,
  authorizeRoles("admin"), // only admin
  logActivity("Add Product"),
  upload.any(), // handle multiple images
  addProduct);

// Remove product
productRouter.delete(
  "/:id",
  authUser,
  authorizeRoles("admin"),logActivity("Remove Product"),removeProduct);

  // update 
  productRouter.put("/update/:id",authUser,authorizeRoles("admin"),logActivity("Update Product"),upload.any(),updateProduct);

export default productRouter;
