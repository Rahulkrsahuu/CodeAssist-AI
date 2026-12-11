const Review = require("../models/Review");
const mongoose = require("mongoose");

// Get current user's review history
const getAllReviews = async (req, res) => {

    try {

        const reviews = await Review.find({
            sessionId: req.sessionId
        })
            .sort({ createdAt: -1 })
            .limit(50);

        return res.status(200).json({
            success: true,
            count: reviews.length,
            data: reviews
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: "Unable to fetch reviews"
        });
    }
};


// Get a specific review
const getReviewById = async (req, res) => {

    try {

        const { id } = req.params;

        if (!mongoose.isObjectIdOrHexString(id)) {

            return res.status(400).json({
                success: false,
                message: "Invalid review ID"
            });
        }

        const review = await Review.findOne({
            _id: id,
            sessionId: req.sessionId
        });

        if (!review) {

            return res.status(404).json({
                success: false,
                message: "Review not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: review
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: "Unable to fetch review"
        });
    }
};


// Delete current user's review
const deleteReview = async (req, res) => {

    try {

        const { id } = req.params;

        if (!mongoose.isObjectIdOrHexString(id)) {

            return res.status(400).json({
                success: false,
                message: "Invalid review ID"
            });
        }

        const review = await Review.findOneAndDelete({
            _id: id,
            sessionId: req.sessionId
        });

        if (!review) {

            return res.status(404).json({
                success: false,
                message: "Review not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Review deleted successfully"
        });

    } catch (error) {

        return res.status(500).json({
            success: false,
            message: "Unable to delete review"
        });
    }
};


module.exports = {
    getAllReviews,
    getReviewById,
    deleteReview
};