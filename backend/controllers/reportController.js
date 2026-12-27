// controllers/reportController.js
const path = require("path");
const { generatePdfReport, generateExcelReport, OUTPUT_DIR } = require("../services/reportService");
const { ReportModel } = require("../models/reportModel");
const { CaseModel } = require("../models/caseModel");
const { ActivityLogModel } = require("../models/activityLogModel");

async function createPdfReport(req, res) {
  try {
    const { reportId, filename } = await generatePdfReport(req.params.caseId, req.user.id);
    await ActivityLogModel.log({ userId: req.user.id, caseId: req.params.caseId, action: "REPORT_GENERATED", details: `PDF: ${filename}`, ipAddress: req.ip });
    return res.status(201).json({ success: true, message: "PDF report generated", data: { reportId, downloadUrl: `/api/cases/${req.params.caseId}/reports/${reportId}/download` } });
  } catch (err) {
    console.error("createPdfReport error:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
}

async function createExcelReport(req, res) {
  try {
    const { reportId, filename } = await generateExcelReport(req.params.caseId, req.user.id);
    await ActivityLogModel.log({ userId: req.user.id, caseId: req.params.caseId, action: "REPORT_GENERATED", details: `Excel: ${filename}`, ipAddress: req.ip });
    return res.status(201).json({ success: true, message: "Excel report generated", data: { reportId, downloadUrl: `/api/cases/${req.params.caseId}/reports/${reportId}/download` } });
  } catch (err) {
    console.error("createExcelReport error:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
}

async function listReports(req, res) {
  try {
    const reports = await ReportModel.listByCase(req.params.caseId);
    return res.status(200).json({ success: true, data: { reports } });
  } catch (err) { return res.status(500).json({ success: false, message: "Internal server error" }); }
}

async function downloadReport(req, res) {
  try {
    const report = await ReportModel.findById(req.params.reportId);
    if (!report || report.case_id.toString() !== req.params.caseId) {
      return res.status(404).json({ success: false, message: "Report not found" });
    }
    const caseRecord = await CaseModel.findById(req.params.caseId);
    const ext = path.extname(report.file_path) || (report.report_type === "pdf" ? ".pdf" : ".xlsx");
    const safePrefix = (caseRecord?.case_number || "case").replace(/[^a-zA-Z0-9_-]/g, "_");
    const downloadName = `${safePrefix}_${report.report_type}_report${ext}`;
    return res.download(path.join(OUTPUT_DIR, report.file_path), downloadName);
  } catch (err) { return res.status(500).json({ success: false, message: "Internal server error" }); }
}

module.exports = { createPdfReport, createExcelReport, listReports, downloadReport };
