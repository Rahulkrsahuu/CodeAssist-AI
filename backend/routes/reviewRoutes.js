const express = require("express");

const router = express.Router();

const {
    generateReview
} = require("../controllers/reviewController");

router.post("/", generateReview);

module.exports = router;