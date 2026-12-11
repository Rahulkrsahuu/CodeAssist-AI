const { reviewCode } = require("../services/aiService");
const Review = require("../models/Review");

const generateReview = async (req, res) => {
  const startTime = Date.now();
  let stage = "Session validation";

  res.once("finish", () => {
    console.log(`HTTP ${res.statusCode} - ${Date.now() - startTime}ms`);
  });

  try {
    // Validate session
    console.log("Session available:", !!req.sessionId);

    if (!req.sessionId) {
      return res.status(401).json({
        success: false,
        message: "Invalid session.",
      });
    }

    // Validate input
    stage = "Input validation";

    const { code, language } = req.body || {};

    if (
      typeof code !== "string" ||
      typeof language !== "string" ||
      !code.trim() ||
      !language.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Code and language are required.",
      });
    }

    if (code.length > 20000) {
      return res.status(400).json({
        success: false,
        message: "Code exceeds the 20,000 character limit.",
      });
    }

    // Generate AI review
    stage = "Gemini API";

    console.log("Generating AI review...");

    const aiStart = Date.now();

    const review = await reviewCode(code, language);

    console.log(`AI processing: ${Date.now() - aiStart}ms`);

    // Save review in MongoDB
    stage = "MongoDB save";

    console.log("Saving review to MongoDB...");

    const dbStart = Date.now();

    const savedReview = await Review.create({
      sessionId: req.sessionId,
      language,
      originalCode: code,
      summary: review.summary,
      bugs: review.bugs,
      correctedCode: review.correctedCode,
      explanation: review.explanation,
      timeComplexity: review.timeComplexity,
      spaceComplexity: review.spaceComplexity,
      suggestions: review.suggestions,
    });

    console.log(`MongoDB save: ${Date.now() - dbStart}ms`);

    // Remove private session information
    stage = "Response generation";

    const reviewData = savedReview.toObject();

    delete reviewData.sessionId;

    console.log("Review completed successfully");

    return res.status(200).json({
      success: true,
      processingTime: Date.now() - startTime,
      data: reviewData,
    });
  } catch (error) {
    console.error("Failed Stage:", stage);
    console.error("Error Name:", error.name);
    console.error("Error Status:", error.status);

    if (error.name === "ValidationError") {
      console.error("Invalid fields:", Object.keys(error.errors || {}));
    }

    const status = Number(error.status);
    if (status === 401 || status === 403) {
      return res.status(502).json({
        success: false,
        message:
          "AI service authentication failed. Please contact the administrator.",
      });
    }

    if (status === 429) {
      return res.status(429).json({
        success: false,
        message: "AI usage limit reached. Try again later.",
      });
    }

    if (/timeout|timed out|abort/i.test(`${error.name} ${error.message}`)) {
      return res.status(504).json({
        success: false,
        message: "Request timed out.",
      });
    }

    if (status === 503) {
      return res.status(503).json({
        success: false,
        message: "AI service is temporarily unavailable.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to generate code review.",
    });
  }
};

module.exports = { generateReview };
