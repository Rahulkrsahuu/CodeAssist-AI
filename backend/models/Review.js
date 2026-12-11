const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema({

    sessionId: {
        type: String,
        required: true,
        select: false
    },

    language: {
        type: String,
        required: true
    },

    originalCode: {
        type: String,
        required: true
    },

    summary: {
        type: String,
        required: true
    },

    bugs: [
        {
            line: Number,
            issue: String,
            severity: {
                type: String,
                enum: ["Low", "Medium", "High"]
            },
            solution: String
        }
    ],

    correctedCode: {
        type: String
    },

    explanation: {
        type: String
    },

    timeComplexity: {
        type: String
    },

    spaceComplexity: {
        type: String
    },

    suggestions: [
        String
    ]

}, {
    timestamps: true
});

// Improve session-based history queries
reviewSchema.index({
    sessionId: 1,
    createdAt: -1
});

const Review = mongoose.model("Review", reviewSchema);

module.exports = Review;