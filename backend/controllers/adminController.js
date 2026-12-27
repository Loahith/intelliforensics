// controllers/adminController.js
const { UserModel } = require("../models/userModel");
const { CaseModel } = require("../models/caseModel");
const { ReportModel } = require("../models/reportModel");
const { ActivityLogModel } = require("../models/activityLogModel");
const { AiAnalysisModel } = require("../models/aiAnalysisModel");

async function listUsers(req, res) {
  try { return res.status(200).json({ success: true, data: { users: await UserModel.listAll() } }); }
  catch (err) { return res.status(500).json({ success: false, message: "Internal server error" }); }
}

async function setUserActiveStatus(req, res) {
  try {
    const { id } = req.params;
    const { isActive } = req.body;
    await UserModel.setActiveStatus(id, !!isActive);
    await ActivityLogModel.log({ userId: req.user.id, action: "USER_STATUS_CHANGED", details: `User ${id} set to ${isActive ? "active" : "inactive"}`, ipAddress: req.ip });
    return res.status(200).json({ success: true, message: "User status updated" });
  } catch (err) { return res.status(500).json({ success: false, message: "Internal server error" }); }
}

async function listAllCases(req, res) {
  try { return res.status(200).json({ success: true, data: { cases: await CaseModel.listAll() } }); }
  catch (err) { return res.status(500).json({ success: false, message: "Internal server error" }); }
}

async function assignCase(req, res) {
  try {
    const { id } = req.params;
    const { assignedTo } = req.body;
    await CaseModel.assignTo(id, assignedTo);
    await ActivityLogModel.log({ userId: req.user.id, caseId: id, action: "CASE_ASSIGNED", details: `Assigned to user ${assignedTo}`, ipAddress: req.ip });
    return res.status(200).json({ success: true, message: "Case assigned" });
  } catch (err) { return res.status(500).json({ success: false, message: "Internal server error" }); }
}

async function listAllReports(req, res) {
  try { return res.status(200).json({ success: true, data: { reports: await ReportModel.listAll() } }); }
  catch (err) { return res.status(500).json({ success: false, message: "Internal server error" }); }
}

async function listLogs(req, res) {
  try {
    const limit = Math.min(Number(req.query.limit) || 100, 500);
    const logs = await ActivityLogModel.listRecent(limit);
    return res.status(200).json({ success: true, data: { logs } });
  } catch (err) { return res.status(500).json({ success: false, message: "Internal server error" }); }
}

async function getAiUsage(req, res) {
  try {
    const [usage, total_runs] = await Promise.all([AiAnalysisModel.countByType(), AiAnalysisModel.totalCount()]);
    const formatted = usage.map((u) => ({ analysis_type: u._id, run_count: u.run_count, last_run: u.last_run }));
    return res.status(200).json({ success: true, data: { usage: formatted, total_runs } });
  } catch (err) { return res.status(500).json({ success: false, message: "Internal server error" }); }
}

module.exports = { listUsers, setUserActiveStatus, listAllCases, assignCase, listAllReports, listLogs, getAiUsage };
