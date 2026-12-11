require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");

const reviewRoutes = require("./routes/reviewRoutes");
const historyRoutes = require("./routes/historyRoutes");

const app = express();

const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
    origin: [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        process.env.FRONTEND_URL
    ].filter(Boolean),

    methods: ["GET", "POST", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type"]
}));

app.use(express.json({ limit: "100kb" }));

// Root Route
app.get("/", (req, res) => {
  res.send("CodeAssist AI Backend is Running!");
});

// Health Check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Server is working",
  });
});

// API Routes
app.use("/api/review", reviewRoutes);
app.use("/api/history", historyRoutes);

// Connect database and start server
const startServer = async () => {
  await connectDB();

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
