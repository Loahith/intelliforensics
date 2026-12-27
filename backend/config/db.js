// config/db.js - MongoDB connection via Mongoose

const mongoose = require("mongoose");
require("dotenv").config();

async function connectDB() {
  if (!process.env.MONGODB_URI) {
    console.error("❌ MONGODB_URI is not set in environment variables");
    return false;
  }
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log("✅ MongoDB connected successfully");
    return true;
  } catch (err) {
    console.error("❌ MongoDB connection failed:", err.message);
    return false;
  }
}

module.exports = { connectDB };
