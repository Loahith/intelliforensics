// routes/adminRoutes.js
const express = require("express");
const router = express.Router();
const { listUsers, setUserActiveStatus, listAllCases, assignCase, listAllReports, listLogs, getAiUsage } = require("../controllers/adminController");
const { authenticate, authorize } = require("../middleware/authMiddleware");

router.use(authenticate, authorize("admin"));
router.get("/users", listUsers);
router.patch("/users/:id/status", setUserActiveStatus);
router.get("/cases", listAllCases);
router.patch("/cases/:id/assign", assignCase);
router.get("/reports", listAllReports);
router.get("/logs", listLogs);
router.get("/ai-usage", getAiUsage);

module.exports = router;
