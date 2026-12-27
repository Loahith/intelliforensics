// models/browserHistoryModel.js
const mongoose = require("mongoose");

const browserHistorySchema = new mongoose.Schema({
  case_id:    { type: mongoose.Schema.Types.ObjectId, ref: "Case", required: true },
  url:        { type: String, required: true },
  title:      { type: String, default: null },
  visited_at: { type: Date, required: true },
  is_flagged: { type: Boolean, default: false },
}, { timestamps: { createdAt: "created_at" } });

browserHistorySchema.index({ case_id: 1 });
browserHistorySchema.index({ case_id: 1, visited_at: -1 });

const BrowserHistory = mongoose.model("BrowserHistory", browserHistorySchema);

const BrowserHistoryModel = {
  async bulkInsert(caseId, entries) {
    if (!entries.length) return { inserted: 0, skipped: 0 };
    const docs = [];
    let skipped = 0;
    for (const e of entries) {
      if (!e.url || !e.visited_at || isNaN(Date.parse(e.visited_at))) { skipped++; continue; }
      docs.push({ case_id: caseId, url: e.url, title: e.title || null, visited_at: new Date(e.visited_at) });
    }
    if (!docs.length) return { inserted: 0, skipped };
    const result = await BrowserHistory.insertMany(docs, { ordered: false });
    return { inserted: result.length, skipped };
  },
  async listByCase(caseId) {
    return BrowserHistory.find({ case_id: caseId }).sort({ visited_at: -1 }).lean();
  },
};

module.exports = { BrowserHistoryModel, BrowserHistory };
