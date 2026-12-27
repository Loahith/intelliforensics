// controllers/aiController.js
const { buildIndexForCase } = require("../services/vectorStoreService");
const { askCaseQuestion } = require("../services/ragService");
const { analyzeCommunication } = require("../services/analysis/communicationAnalysis");
const { detectSuspiciousActivity } = require("../services/analysis/suspiciousActivity");
const { analyzeBehavior } = require("../services/analysis/behavioralAnalysis");
const { reconstructTimeline } = require("../services/analysis/timelineReconstruction");
const { rankSuspects } = require("../services/analysis/suspectRanking");
const { CaseModel } = require("../models/caseModel");
const { ActivityLogModel } = require("../models/activityLogModel");

async function requireCase(req, res) {
  const caseRecord = await CaseModel.findById(req.params.caseId);
  if (!caseRecord) { res.status(404).json({ success: false, message: "Case not found" }); return null; }
  return caseRecord;
}

async function buildIndex(req, res) {
  try {
    if (!await requireCase(req, res)) return;
    const result = await buildIndexForCase(req.params.caseId);
    await ActivityLogModel.log({ userId: req.user.id, caseId: req.params.caseId, action: "AI_INDEX_BUILT", details: `Indexed ${result.indexed} chunks`, ipAddress: req.ip });
    return res.status(200).json({ success: true, message: "Index built", data: result });
  } catch (err) { console.error("buildIndex error:", err); return res.status(500).json({ success: false, message: err.message }); }
}

async function chat(req, res) {
  try {
    if (!await requireCase(req, res)) return;
    const { question } = req.body;
    if (!question?.trim()) return res.status(400).json({ success: false, message: "question is required" });
    const result = await askCaseQuestion(req.params.caseId, question);
    return res.status(200).json({ success: true, data: result });
  } catch (err) { console.error("chat error:", err); return res.status(500).json({ success: false, message: err.message }); }
}

async function communicationAnalysis(req, res) {
  try {
    if (!await requireCase(req, res)) return;
    return res.status(200).json({ success: true, data: await analyzeCommunication(req.params.caseId) });
  } catch (err) { return res.status(500).json({ success: false, message: err.message }); }
}

async function suspiciousActivity(req, res) {
  try {
    if (!await requireCase(req, res)) return;
    return res.status(200).json({ success: true, data: await detectSuspiciousActivity(req.params.caseId) });
  } catch (err) { return res.status(500).json({ success: false, message: err.message }); }
}

async function behavioralAnalysis(req, res) {
  try {
    if (!await requireCase(req, res)) return;
    return res.status(200).json({ success: true, data: await analyzeBehavior(req.params.caseId) });
  } catch (err) { return res.status(500).json({ success: false, message: err.message }); }
}

async function timeline(req, res) {
  try {
    if (!await requireCase(req, res)) return;
    return res.status(200).json({ success: true, data: await reconstructTimeline(req.params.caseId) });
  } catch (err) { return res.status(500).json({ success: false, message: err.message }); }
}

async function suspectRanking(req, res) {
  try {
    if (!await requireCase(req, res)) return;
    return res.status(200).json({ success: true, data: await rankSuspects(req.params.caseId) });
  } catch (err) { return res.status(500).json({ success: false, message: err.message }); }
}

module.exports = { buildIndex, chat, communicationAnalysis, suspiciousActivity, behavioralAnalysis, timeline, suspectRanking };
