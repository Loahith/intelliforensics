// services/analysis/suspiciousActivity.js
const { Message } = require("../../models/messageModel");
const { Contact } = require("../../models/contactModel");
const { AiAnalysisModel } = require("../../models/aiAnalysisModel");
const { CaseModel } = require("../../models/caseModel");
const { generateText } = require("../../utils/groqClient");

const CATEGORY_KEYWORDS = {
  fraud: ["scam","wire transfer","bitcoin","untraceable","payment urgent","otp","password"],
  drugs: ["drugs","cocaine","heroin"],
  threat: ["kill","gun","bomb","threat","kidnap"],
  blackmail: ["blackmail"],
};

function categorize(content) {
  if (!content) return [];
  const lower = content.toLowerCase();
  return Object.entries(CATEGORY_KEYWORDS).filter(([, kws]) => kws.some((kw) => lower.includes(kw))).map(([cat]) => cat);
}

async function detectSuspiciousActivity(caseId) {
  const [flaggedMessages, totalCount] = await Promise.all([
    Message.find({ case_id: caseId, is_flagged: true }).sort({ sent_at: -1 }).lean(),
    Message.countDocuments({ case_id: caseId }),
  ]);

  const contactIds = [...new Set(flaggedMessages.filter((m) => m.contact_id).map((m) => m.contact_id.toString()))];
  const contacts = await Contact.find({ _id: { $in: contactIds } }).lean();
  const contactMap = new Map(contacts.map((c) => [c._id.toString(), c]));

  const categorized = flaggedMessages.map((m) => ({
    id: m._id.toString(),
    contact_name: m.contact_id ? contactMap.get(m.contact_id.toString())?.name || "Unknown" : "Unknown",
    content: m.content,
    sent_at: m.sent_at,
    categories: categorize(m.content),
  }));

  const riskByContact = {};
  for (const m of categorized) {
    riskByContact[m.contact_name] = (riskByContact[m.contact_name] || 0) + 1;
  }

  const flaggedRatio = totalCount > 0 ? flaggedMessages.length / totalCount : 0;
  const riskScore = Math.min(100, Math.round(flaggedRatio * 100 + flaggedMessages.length * 5));

  let aiSummary = null;
  if (flaggedMessages.length > 0) {
    const sample = categorized.slice(0, 15).map((m) => `- "${m.content}" (${m.categories.join(", ") || "uncategorized"})`).join("\n");
    try {
      aiSummary = await generateText(
        `You are a forensic analyst. Summarize the suspicious pattern shown by these flagged messages in 3-4 sentences.\n\nFlagged messages:\n${sample}`,
        { temperature: 0.2, maxOutputTokens: 300 }
      );
    } catch (err) {
      aiSummary = `AI summary unavailable: ${err.message}`;
    }
  }

  const result = { flagged_message_count: flaggedMessages.length, total_message_count: totalCount, risk_score: riskScore, risk_by_contact: riskByContact, flagged_messages: categorized, ai_summary: aiSummary };

  await AiAnalysisModel.save({ caseId, analysisType: "suspicious_activity", resultJson: result, confidenceScore: riskScore });
  await CaseModel.updateRiskScore(caseId, riskScore);
  return result;
}

module.exports = { detectSuspiciousActivity };
