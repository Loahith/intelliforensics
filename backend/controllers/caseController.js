// controllers/caseController.js
const path = require("path");
const { v4: uuidv4 } = require("uuid");
const { CaseModel } = require("../models/caseModel");
const { ContactModel } = require("../models/contactModel");
const { CallModel } = require("../models/callModel");
const { MessageModel } = require("../models/messageModel");
const { LocationModel } = require("../models/locationModel");
const { MediaModel } = require("../models/mediaModel");
const { BrowserHistoryModel } = require("../models/browserHistoryModel");
const { ActivityLogModel } = require("../models/activityLogModel");
const { extractEvidence } = require("../services/evidenceExtractionService");

async function createCase(req, res) {
  try {
    const { title, description, priority, deviceInfo } = req.body;
    if (!title) return res.status(400).json({ success: false, message: "Case title is required" });
    const caseNumber = `CASE-${new Date().getFullYear()}-${uuidv4().slice(0, 8).toUpperCase()}`;
    const caseId = await CaseModel.create({ caseNumber, title, description, createdBy: req.user.id, priority, deviceInfo });
    await ActivityLogModel.log({ userId: req.user.id, caseId, action: "CASE_CREATED", details: `Case ${caseNumber} created`, ipAddress: req.ip });
    const newCase = await CaseModel.findById(caseId);
    return res.status(201).json({ success: true, message: "Case created", data: { case: newCase } });
  } catch (err) {
    console.error("createCase error:", err);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
}

async function listCases(req, res) {
  try {
    const cases = await CaseModel.listForUser(req.user.id, req.user.role);
    return res.status(200).json({ success: true, data: { cases } });
  } catch (err) { return res.status(500).json({ success: false, message: "Internal server error" }); }
}

async function getCase(req, res) {
  try {
    const caseRecord = await CaseModel.findById(req.params.id);
    if (!caseRecord) return res.status(404).json({ success: false, message: "Case not found" });
    return res.status(200).json({ success: true, data: { case: caseRecord } });
  } catch (err) { return res.status(500).json({ success: false, message: "Internal server error" }); }
}

async function updateCaseStatus(req, res) {
  try {
    const { status } = req.body;
    const validStatuses = ["open","in_progress","closed","archived"];
    if (!validStatuses.includes(status)) return res.status(400).json({ success: false, message: "Invalid status" });
    await CaseModel.updateStatus(req.params.id, status);
    await ActivityLogModel.log({ userId: req.user.id, caseId: req.params.id, action: "CASE_STATUS_UPDATED", details: `Status changed to ${status}`, ipAddress: req.ip });
    return res.status(200).json({ success: true, message: "Status updated" });
  } catch (err) { return res.status(500).json({ success: false, message: "Internal server error" }); }
}

async function uploadUfdr(req, res) {
  try {
    const caseId = req.params.id;
    const caseRecord = await CaseModel.findById(caseId);
    if (!caseRecord) return res.status(404).json({ success: false, message: "Case not found" });
    if (!req.file) return res.status(400).json({ success: false, message: "No file uploaded" });
    const ext = path.extname(req.file.originalname).toLowerCase().replace(".", "");
    const fileType = ["xml","json","csv"].includes(ext) ? ext : null;
    if (!fileType) return res.status(400).json({ success: false, message: "Unsupported file extension" });
    const evidenceType = req.body.evidenceType || null;
    if (fileType === "csv" && !evidenceType) return res.status(400).json({ success: false, message: "evidenceType required for CSV" });
    await CaseModel.updateUploadInfo(caseId, { filename: req.file.originalname, fileType, status: "processing" });
    await ActivityLogModel.log({ userId: req.user.id, caseId, action: "UFDR_UPLOAD_STARTED", details: `File: ${req.file.originalname}`, ipAddress: req.ip });
    const summary = await extractEvidence(caseId, req.file.path, fileType, evidenceType);
    await ActivityLogModel.log({ userId: req.user.id, caseId, action: "UFDR_UPLOAD_COMPLETED", details: JSON.stringify(summary), ipAddress: req.ip });
    return res.status(200).json({ success: true, message: "UFDR file processed successfully", data: { summary } });
  } catch (err) {
    console.error("uploadUfdr error:", err);
    return res.status(500).json({ success: false, message: "Failed to process UFDR file", error: err.message, summary: err.summary || null });
  }
}

async function getEvidenceSummary(req, res) {
  try {
    const caseId = req.params.id;
    const [contacts, calls, messages, locations, media, browserHistory] = await Promise.all([
      ContactModel.listByCase(caseId), CallModel.listByCase(caseId), MessageModel.listByCase(caseId),
      LocationModel.listByCase(caseId), MediaModel.listByCase(caseId), BrowserHistoryModel.listByCase(caseId),
    ]);
    return res.status(200).json({ success: true, data: { counts: { contacts: contacts.length, calls: calls.length, messages: messages.length, locations: locations.length, media_files: media.length, browser_history: browserHistory.length } } });
  } catch (err) { return res.status(500).json({ success: false, message: "Internal server error" }); }
}

module.exports = { createCase, listCases, getCase, updateCaseStatus, uploadUfdr, getEvidenceSummary };
