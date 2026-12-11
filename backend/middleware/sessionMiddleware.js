const crypto = require("node:crypto");

const sessionMiddleware = (req, res, next) => {

    const sessionToken = req.get("X-Session-Token");

    // Validate session token
    if (
        !sessionToken ||
        !/^[a-f0-9]{64}$/.test(sessionToken)
    ) {
        return res.status(401).json({
            success: false,
            message: "Invalid or missing session token"
        });
    }

    // Generate secure hash
    const sessionId = crypto
        .createHash("sha256")
        .update(sessionToken)
        .digest("hex");

    req.sessionId = sessionId;

    next();
};

module.exports = sessionMiddleware;