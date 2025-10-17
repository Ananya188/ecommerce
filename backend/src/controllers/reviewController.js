import mongoose from "mongoose";
import logger from "../config/logger.js";
import Review from "../models/reviewModels.js";


// Create a new review
export const createReview = async (req, res) => {
  try {
    const { product, rating, comment } = req.body;
    const user = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(product)) {
      logger.warn(`Invalid product ID: ${product}`);
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const existingReview = await Review.findOne({ product, user });
    if (existingReview) {
      logger.warn(`User ${user} already reviewed product ${product}`);
      return res.status(400).json({ message: "You have already reviewed this product" });
    }

    const review = await Review.create({ user, product, rating, comment });
    logger.info(`Review created by user ${user} for product ${product}`);

    res.status(201).json(review);
  } catch (error) {
    logger.error(`Error creating review: ${error.message}`);
    res.status(500).json({ message: "Server error" });
  }
};

// Get all reviews for a product
export const getReviewsByProduct = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      logger.warn(`Invalid product ID: ${productId}`);
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const reviews = await Review.find({ product: productId })
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json(reviews);
  } catch (error) {
    logger.error(`Error fetching reviews: ${error.message}`);
    res.status(500).json({ message: "Server error" });
  }
};

// Update a review
export const updateReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { rating, comment } = req.body;
    const user = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(reviewId)) {
      logger.warn(`Invalid review ID: ${reviewId}`);
      return res.status(400).json({ message: "Invalid review ID" });
    }

    const review = await Review.findById(reviewId);
    if (!review) {
      logger.warn(`Review not found: ${reviewId}`);
      return res.status(404).json({ message: "Review not found" });
    }

    if (review.user.toString() !== user.toString()) {
      logger.warn(`User ${user} attempted to update review ${reviewId} without permission`);
      return res.status(403).json({ message: "Not authorized to update this review" });
    }

    review.rating = rating ?? review.rating;
    review.comment = comment ?? review.comment;

    await review.save();
    logger.info(`Review ${reviewId} updated by user ${user}`);
    res.status(200).json(review);
  } catch (error) {
    logger.error(`Error updating review: ${error.message}`);
    res.status(500).json({ message: "Server error" });
  }
};

// Delete a review
export const deleteReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const user = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(reviewId)) {
      logger.warn(`Invalid review ID: ${reviewId}`);
      return res.status(400).json({ message: "Invalid review ID" });
    }

    const review = await Review.findById(reviewId);
    if (!review) {
      logger.warn(`Review not found: ${reviewId}`);
      return res.status(404).json({ message: "Review not found" });
    }

    if (review.user.toString() !== user.toString() && !req.user.isAdmin) {
      logger.warn(`User ${user} attempted to delete review ${reviewId} without permission`);
      return res.status(403).json({ message: "Not authorized to delete this review" });
    }

    await review.remove();
    logger.info(`Review ${reviewId} deleted by user ${user}`);
    res.status(200).json({ message: "Review deleted successfully" });
  } catch (error) {
    logger.error(`Error deleting review: ${error.message}`);
    res.status(500).json({ message: "Server error" });
  }
};

// Get average rating for a product
export const getAverageRating = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      logger.warn(`Invalid product ID: ${productId}`);
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const result = await Review.aggregate([
      { $match: { product: mongoose.Types.ObjectId(productId) } },
      { $group: { _id: "$product", avgRating: { $avg: "$rating" }, count: { $sum: 1 } } },
    ]);

    res.status(200).json(result[0] || { avgRating: 0, count: 0 });
  } catch (error) {
    logger.error(`Error calculating average rating: ${error.message}`);
    res.status(500).json({ message: "Server error" });
  }
};
