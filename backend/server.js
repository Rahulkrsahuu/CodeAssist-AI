require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");

const reviewRoutes = require("./routes/reviewRoutes");
const historyRoutes = require("./routes/historyRoutes");

const sessionMiddleware = require(
    "./middleware/sessionMiddleware"
);

const app = express();

const PORT = process.env.PORT || 3000;


// CORS configuration
app.use(cors({

    origin: [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        process.env.FRONTEND_URL
            ?.trim()
            .replace(/\/+$/, "")
    ].filter(Boolean),

    methods: [
        "GET",
        "POST",
        "DELETE",
        "OPTIONS"
    ],

    allowedHeaders: [
        "Content-Type",
        "X-Session-Token"
    ]

}));


app.use(express.json({
    limit: "100kb"
}));


// Root route
app.get("/", (req, res) => {

    res.send("CodeAssist AI Backend is Running!");

});


// Health check
app.get("/api/health", (req, res) => {

    res.json({
        success: true,
        message: "Server is working"
    });

});


// Protected API routes
app.use(
    "/api/review",
    sessionMiddleware,
    reviewRoutes
);

app.use(
    "/api/history",
    sessionMiddleware,
    historyRoutes
);


// Start server
const startServer = async () => {

    await connectDB();

    app.listen(PORT, "0.0.0.0", () => {

        console.log(
            `Server running on port ${PORT}`
        );

    });
};

startServer();