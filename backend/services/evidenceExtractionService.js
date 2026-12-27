// services/evidenceExtractionService.js
// Auto-triggers all AI analyses after successful UFDR extraction
const path = require("path");
const { parseJsonUfdr } = require("../utils/parsers/jsonParser");
const { parseXmlUfdr } = require("../utils/parsers/xmlParser");
const { parseCsvUfdr } = require("../utils/parsers/csvParser");
const { CaseModel } = require("../models/caseModel");
const { ContactModel } = require("../models/contactModel");
const { CallModel } = require("../models/callModel");
const { MessageModel } = require("../models/messageModel");
const { LocationModel } = require("../models/locationModel");
const { MediaModel } = require("../models/mediaModel");
const { BrowserHistoryModel } = require("../models/browserHistoryModel");

async function buildContactMap(caseId, normalized) {
  const phoneSet = new Set();
  normalized.contacts.forEach((c) => c.phone && phoneSet.add(c.phone));
  normalized.calls.forEach((c) => c.phone_number && phoneSet.add(c.phone_number));
  normalized.messages.forEach((m) => m.phone_number && phoneSet.add(m.phone_number));

  const contactIdByPhone = new Map();
  for (const phone of phoneSet) {
    const match = normalized.contacts.find((c) => c.phone === phone);
    const id = await ContactModel.findOrCreateByPhone(caseId, phone, match?.name || null);
    if (id) contactIdByPhone.set(phone, id);
  }
  return contactIdByPhone;
}

async function runAutoAnalysis(caseId) {
  // Fire-and-forget: run all analyses in background after upload
  // Errors here don't fail the upload response
  try {
    const { analyzeCommunication } = require("./analysis/communicationAnalysis");
    const { detectSuspiciousActivity } = require("./analysis/suspiciousActivity");
    const { analyzeBehavior } = require("./analysis/behavioralAnalysis");
    const { reconstructTimeline } = require("./analysis/timelineReconstruction");
    const { rankSuspects } = require("./analysis/suspectRanking");

    await Promise.all([
      analyzeCommunication(caseId),
      detectSuspiciousActivity(caseId),
      analyzeBehavior(caseId),
      reconstructTimeline(caseId),
      rankSuspects(caseId),
    ]);
    console.log(`✅ Auto-analysis complete for case ${caseId}`);
  } catch (err) {
    console.error(`⚠️  Auto-analysis error for case ${caseId}:`, err.message);
  }
}

async function extractEvidence(caseId, filePath, fileType, evidenceType = null) {
  await CaseModel.updateUploadStatus(caseId, "processing");
  const summary = {
    contacts: { inserted: 0 },
    calls: { inserted: 0, skipped: 0 },
    messages: { inserted: 0, skipped: 0 },
    locations: { inserted: 0, skipped: 0 },
    media_files: { inserted: 0, skipped: 0 },
    browser_history: { inserted: 0, skipped: 0 },
    errors: [],
    auto_analysis: "triggered",
  };

  try {
    let normalized;
    if (fileType === "json") normalized = parseJsonUfdr(filePath);
    else if (fileType === "xml") normalized = await parseXmlUfdr(filePath);
    else if (fileType === "csv") normalized = parseCsvUfdr(filePath, evidenceType);
    else throw new Error(`Unsupported file type: ${fileType}`);

    summary.contacts.inserted = await ContactModel.bulkInsert(caseId, normalized.contacts);
    const contactIdByPhone = await buildContactMap(caseId, normalized);
    summary.calls = await CallModel.bulkInsert(caseId, normalized.calls, contactIdByPhone);
    summary.messages = await MessageModel.bulkInsert(caseId, normalized.messages, contactIdByPhone);
    summary.locations = await LocationModel.bulkInsert(caseId, normalized.locations);
    summary.media_files = await MediaModel.bulkInsert(caseId, normalized.media_files);
    summary.browser_history = await BrowserHistoryModel.bulkInsert(caseId, normalized.browser_history);

    await CaseModel.updateUploadStatus(caseId, "completed");

    // Trigger all AI analyses automatically (non-blocking)
    setImmediate(() => runAutoAnalysis(caseId));

    return summary;
  } catch (err) {
    summary.errors.push(err.message);
    summary.auto_analysis = "skipped";
    await CaseModel.updateUploadStatus(caseId, "failed");
    throw Object.assign(new Error(err.message), { summary });
  }
}

module.exports = { extractEvidence };
