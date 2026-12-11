const express = require("express");

const router = express.Router();

const {
    getAllReviews,
    getReviewById,
    deleteReview
} = require("../controllers/historyController");

router.get("/", getAllReviews);

router.get("/:id", getReviewById);

router.delete("/:id", deleteReview);

module.exports = router;