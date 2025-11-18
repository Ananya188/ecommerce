import express from "express";
import { authorizeRoles, authUser } from "../middleware/auth.js";
import { createReview, deleteReview, getAverageRating, getReviewsByProduct, updateReview } from "../controllers/reviewController.js";


const reviewRouter = express.Router();

/**
 * @route   POST /api/reviews
 * @desc    Create a new review
 * @access  Private (Logged-in user)
 */
reviewRouter.post("/create",authUser, createReview);

/**
 * @route   GET /api/reviews/product/:productId
 * @desc    Get all reviews for a specific product
 * @access  Public
 */
reviewRouter.get("/list/:productId", getReviewsByProduct);

/**
 * @route   PUT /api/reviews/:reviewId
 * @desc    Update a review (only owner can update)
 * @access  Private
 */
reviewRouter.put("/:reviewId", authUser,authorizeRoles("admin"), updateReview);

/**
 * @route   DELETE /api/reviews/:reviewId
 * @desc    Delete a review (owner or admin)
 * @access  Private/Admin
 */
reviewRouter.delete("/:reviewId", authUser, deleteReview);

/**
 * @route   GET /api/reviews/average/:productId
 * @desc    Get average rating and count for a product
 * @access  Public
 */
reviewRouter.get("/average/:productId", getAverageRating);

export default reviewRouter;
