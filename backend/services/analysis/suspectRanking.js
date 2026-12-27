// services/analysis/suspectRanking.js
const { Contact } = require("../../models/contactModel");
const { Call } = require("../../models/callModel");
const { Message } = require("../../models/messageModel");
const { AiAnalysisModel } = require("../../models/aiAnalysisModel");

async function rankSuspects(caseId) {
  const [contacts, calls, messages] = await Promise.all([
    Contact.find({ case_id: caseId }).lean(),
    Call.find({ case_id: caseId }).lean(),
    Message.find({ case_id: caseId }).lean(),
  ]);

  const callMap = {}, messageMap = {}, flaggedMap = {}, nightMap = {}, longCallMap = {};

  for (const c of calls) {
    const key = c.contact_id?.toString();
    if (!key) continue;
    callMap[key] = (callMap[key] || 0) + 1;
    const h = new Date(c.call_time).getHours();
    if (h >= 23 || h < 5) nightMap[key] = (nightMap[key] || 0) + 1;
    if (c.duration_secs > 300) longCallMap[key] = (longCallMap[key] || 0) + 1;
  }
  for (const m of messages) {
    const key = m.contact_id?.toString();
    if (!key) continue;
    messageMap[key] = (messageMap[key] || 0) + 1;
    if (m.is_flagged) flaggedMap[key] = (flaggedMap[key] || 0) + 1;
  }

  const ranked = contacts.map((c) => {
    const id = c._id.toString();
    const call_count = callMap[id] || 0;
    const message_count = messageMap[id] || 0;
    const flagged_messages = flaggedMap[id] || 0;
    const night_activity = nightMap[id] || 0;
    const long_calls = longCallMap[id] || 0;
    const total_interactions = call_count + message_count;
    const score = Math.min(100, Math.round(flagged_messages * 10 + total_interactions * 2 + night_activity * 5 + long_calls * 3 + (c.is_suspect ? 20 : 0)));
    return {
      id, name: c.name || "Unknown", phone: c.phone, email: c.email,
      call_count, message_count, total_interactions, flagged_messages,
      night_activity, long_calls, is_suspect: !!c.is_suspect, composite_score: score,
      risk_level: score >= 70 ? "Critical" : score >= 40 ? "Elevated" : score > 0 ? "Low" : "None",
    };
  }).sort((a, b) => b.composite_score - a.composite_score);

  const result = { suspects: ranked, total: ranked.length };
  await AiAnalysisModel.save({ caseId, analysisType: "risk_scoring", inputSummary: "Suspect priority ranking", resultJson: result });
  return result;
}

module.exports = { rankSuspects };
