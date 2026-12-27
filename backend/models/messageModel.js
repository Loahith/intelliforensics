// models/messageModel.js
const mongoose = require("mongoose");

const SUSPICIOUS_KEYWORDS = ["kill","gun","bomb","drugs","cocaine","heroin","payment urgent","wire transfer","bitcoin","untraceable","blackmail","threat","kidnap","scam","otp","password"];

function detectFlag(content) {
  if (!content) return null;
  const lower = content.toLowerCase();
  const hit = SUSPICIOUS_KEYWORDS.find((kw) => lower.includes(kw));
  return hit ? `Keyword match: "${hit}"` : null;
}

const messageSchema = new mongoose.Schema({
  case_id:        { type: mongoose.Schema.Types.ObjectId, ref: "Case", required: true },
  contact_id:     { type: mongoose.Schema.Types.ObjectId, ref: "Contact", default: null },
  platform:       { type: String, enum: ["sms","whatsapp","telegram","other"], default: "sms" },
  direction:      { type: String, enum: ["incoming","outgoing"], required: true },
  content:        { type: String, default: null },
  sent_at:        { type: Date, required: true },
  risk_score:     { type: Number, default: 0 },
  is_flagged:     { type: Boolean, default: false },
  flagged_reason: { type: String, default: null },
}, { timestamps: { createdAt: "created_at" } });

messageSchema.index({ case_id: 1 });
messageSchema.index({ case_id: 1, is_flagged: 1 });
messageSchema.index({ case_id: 1, sent_at: -1 });
messageSchema.index({ content: "text" });

const Message = mongoose.model("Message", messageSchema);

const VALID_PLATFORMS = ["sms","whatsapp","telegram","other"];
const VALID_DIRECTIONS = ["incoming","outgoing"];

const MessageModel = {
  async bulkInsert(caseId, messages, contactIdByPhone) {
    if (!messages.length) return { inserted: 0, skipped: 0 };
    const docs = [];
    let skipped = 0;
    for (const m of messages) {
      const direction = VALID_DIRECTIONS.includes(m.direction) ? m.direction : null;
      if (!direction || !m.sent_at || isNaN(Date.parse(m.sent_at))) { skipped++; continue; }
      const flagReason = detectFlag(m.content);
      docs.push({
        case_id: caseId,
        contact_id: contactIdByPhone.get(m.phone_number) || null,
        platform: VALID_PLATFORMS.includes(m.platform) ? m.platform : "sms",
        direction,
        content: m.content || null,
        sent_at: new Date(m.sent_at),
        risk_score: flagReason ? 60 : 0,
        is_flagged: !!flagReason,
        flagged_reason: flagReason,
      });
    }
    if (!docs.length) return { inserted: 0, skipped };
    const result = await Message.insertMany(docs, { ordered: false });
    return { inserted: result.length, skipped };
  },
  async listByCase(caseId) {
    return Message.find({ case_id: caseId }).sort({ sent_at: -1 }).lean();
  },
  async listFlagged(caseId) {
    return Message.find({ case_id: caseId, is_flagged: true }).sort({ sent_at: -1 }).lean();
  },
};

module.exports = { MessageModel, Message };
