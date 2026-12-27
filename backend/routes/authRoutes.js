// routes/authRoutes.js
const express = require("express");
const router = express.Router();
const { register, login, refresh, getCurrentUser } = require("../controllers/authController");
const { authenticate } = require("../middleware/authMiddleware");
const { authLimiter } = require("../middleware/rateLimitMiddleware");
const { registerValidationRules, loginValidationRules, validate } = require("../middleware/validateMiddleware");

router.post("/register", authLimiter, registerValidationRules, validate, register);
router.post("/login", authLimiter, loginValidationRules, validate, login);
router.post("/refresh", authLimiter, refresh);
router.get("/me", authenticate, getCurrentUser);

module.exports = router;
