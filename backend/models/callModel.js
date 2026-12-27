// models/callModel.js
const mongoose = require("mongoose");

const callSchema = new mongoose.Schema({
  case_id:      { type: mongoose.Schema.Types.ObjectId, ref: "Case", required: true },
  contact_id:   { type: mongoose.Schema.Types.ObjectId, ref: "Contact", default: null },
  phone_number: { type: String, default: null },
  call_type:    { type: String, enum: ["incoming","outgoing","missed"], required: true },
  duration_secs:{ type: Number, default: 0 },
  call_time:    { type: Date, required: true },
  is_flagged:   { type: Boolean, default: false },
}, { timestamps: { createdAt: "created_at" } });

callSchema.index({ case_id: 1 });
callSchema.index({ case_id: 1, call_time: -1 });

const Call = mongoose.model("Call", callSchema);

const VALID_CALL_TYPES = ["incoming", "outgoing", "missed"];

const CallModel = {
  async bulkInsert(caseId, calls, contactIdByPhone) {
    if (!calls.length) return { inserted: 0, skipped: 0 };
    const docs = [];
    let skipped = 0;
    for (const c of calls) {
      if (!VALID_CALL_TYPES.includes(c.call_type) || !c.call_time || isNaN(Date.parse(c.call_time))) { skipped++; continue; }
      docs.push({
        case_id: caseId,
        contact_id: contactIdByPhone.get(c.phone_number) || null,
        phone_number: c.phone_number || null,
        call_type: c.call_type,
        duration_secs: Number(c.duration_secs) || 0,
        call_time: new Date(c.call_time),
      });
    }
    if (!docs.length) return { inserted: 0, skipped };
    const result = await Call.insertMany(docs, { ordered: false });
    return { inserted: result.length, skipped };
  },
  async listByCase(caseId) {
    return Call.find({ case_id: caseId }).sort({ call_time: -1 }).lean();
  },
};

module.exports = { CallModel, Call };
