// routes/dashboardRoutes.js
const express = require("express");
const router = express.Router();
const { getStats } = require("../controllers/dashboardController");
const { authenticate } = require("../middleware/authMiddleware");

router.use(authenticate);
router.get("/stats", getStats);

module.exports = router;
