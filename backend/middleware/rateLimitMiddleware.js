// middleware/rateLimitMiddleware.js
const rateLimit = require("express-rate-limit");

const isDev = process.env.NODE_ENV !== "production";

const apiLimiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: isDev ? Math.max(Number(process.env.RATE_LIMIT_MAX_REQUESTS) || 0, 1000) : Number(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  standardHeaders: true, legacyHeaders: false,
  message: { success: false, message: "Too many requests, please try again later." },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isDev ? 100 : 10,
  standardHeaders: true, legacyHeaders: false,
  message: { success: false, message: "Too many auth attempts, please try again later." },
});

module.exports = { apiLimiter, authLimiter };
