// routes/aiRoutes.js
const express = require("express");
const router = express.Router({ mergeParams: true });
const { buildIndex, chat, communicationAnalysis, suspiciousActivity, behavioralAnalysis, timeline, suspectRanking } = require("../controllers/aiController");
const { authenticate } = require("../middleware/authMiddleware");

router.use(authenticate);
router.post("/build-index", buildIndex);
router.post("/chat", chat);
router.get("/communication-analysis", communicationAnalysis);
router.get("/suspicious-activity", suspiciousActivity);
router.get("/behavioral-analysis", behavioralAnalysis);
router.get("/timeline", timeline);
router.get("/suspect-ranking", suspectRanking);

module.exports = router;
