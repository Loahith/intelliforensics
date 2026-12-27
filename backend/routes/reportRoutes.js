// routes/reportRoutes.js
const express = require("express");
const router = express.Router({ mergeParams: true });
const { createPdfReport, createExcelReport, listReports, downloadReport } = require("../controllers/reportController");
const { authenticate } = require("../middleware/authMiddleware");

router.use(authenticate);
router.post("/pdf", createPdfReport);
router.post("/excel", createExcelReport);
router.get("/", listReports);
router.get("/:reportId/download", downloadReport);

module.exports = router;
