// routes/caseRoutes.js
const express = require("express");
const router = express.Router();
const { createCase, listCases, getCase, updateCaseStatus, uploadUfdr, getEvidenceSummary } = require("../controllers/caseController");
const { authenticate } = require("../middleware/authMiddleware");
const { upload } = require("../middleware/uploadMiddleware");
const aiRoutes = require("./aiRoutes");
const searchRoutes = require("./searchRoutes");
const graphRoutes = require("./graphRoutes");
const reportRoutes = require("./reportRoutes");
const noteRoutes = require("./noteRoutes");

router.use(authenticate);
router.post("/", createCase);
router.get("/", listCases);
router.get("/:id", getCase);
router.patch("/:id/status", updateCaseStatus);
router.post("/:id/upload", upload.single("ufdrFile"), uploadUfdr);
router.get("/:id/evidence-summary", getEvidenceSummary);
router.use("/:caseId/ai", aiRoutes);
router.use("/:caseId/search", searchRoutes);
router.use("/:caseId/graph", graphRoutes);
router.use("/:caseId/reports", reportRoutes);
router.use("/:caseId/notes", noteRoutes);

module.exports = router;
