// server.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const multer = require("multer");
const mongoose = require("mongoose");
const { connectDB } = require("./config/db");
const { apiLimiter } = require("./middleware/rateLimitMiddleware");

const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const caseRoutes = require("./routes/caseRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173", credentials: true }));
app.use(express.json({ limit: "10mb" }));
app.use(apiLimiter);

app.get("/api/health", (req, res) =>
  res.json({
    success: true,
    message: "IntelliForensics AI backend is running",
    db: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  })
);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/cases", caseRoutes);
app.use("/api/dashboard", dashboardRoutes);

// Multer error handler
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError || (err?.message?.includes("Invalid file"))) {
    return res.status(400).json({ success: false, message: err.message });
  }
  next(err);
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ success: false, message: "Internal server error" });
});

const PORT = process.env.PORT || 5000;

console.log(`Starting IntelliForensics AI backend on port ${PORT}...`);
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 IntelliForensics AI backend running on 0.0.0.0:${PORT}`);
  connectDB();
});
