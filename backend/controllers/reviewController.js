const { reviewCode } = require("../services/aiService");
const Review = require("../models/Review");

const generateReview = async (req, res) => {

    const startTime = Date.now();

    res.once("finish", () => {
        console.log(
            `HTTP ${res.statusCode} - ${Date.now() - startTime}ms`
        );
    });

    try {

        const { code, language } = req.body || {};

        // Validate input
        if (
            typeof code !== "string" ||
            typeof language !== "string" ||
            !code.trim() ||
            !language.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Code and language are required."
            });
        }

        if (code.length > 20000) {
            return res.status(400).json({
                success: false,
                message: "Code exceeds the 20,000 character limit."
            });
        }

        // Generate live AI review
        console.log("Generating AI review...");

        const aiStart = Date.now();

        const review = await reviewCode(code, language);

        console.log(
            `AI processing: ${Date.now() - aiStart}ms`
        );

        // Save review
        const dbStart = Date.now();

        const savedReview = await Review.create({
            language,
            originalCode: code,
            summary: review.summary,
            bugs: review.bugs,
            correctedCode: review.correctedCode,
            explanation: review.explanation,
            timeComplexity: review.timeComplexity,
            spaceComplexity: review.spaceComplexity,
            suggestions: review.suggestions
        });

        console.log(
            `MongoDB save: ${Date.now() - dbStart}ms`
        );

        // Return response to frontend
        return res.status(200).json({
            success: true,
            processingTime: Date.now() - startTime,
            data: savedReview
        });

    } catch (error) {

        console.error("Review Error:", error.name);
        console.error("Message:", error.message);

        const status = Number(error.status);

        if (status === 429) {
            return res.status(429).json({
                success: false,
                message: "AI usage limit reached. Try again later."
            });
        }

        if (
            /timeout|timed out|abort/i.test(
                `${error.name} ${error.message}`
            )
        ) {
            return res.status(504).json({
                success: false,
                message: "AI response timed out. Try a smaller code snippet."
            });
        }

        if (status === 503) {
            return res.status(503).json({
                success: false,
                message: "AI service is temporarily unavailable."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to generate code review."
        });
    }
};

module.exports = { generateReview };