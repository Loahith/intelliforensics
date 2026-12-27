// models/reportModel.js
const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema({
  case_id:      { type: mongoose.Schema.Types.ObjectId, ref: "Case", required: true },
  generated_by: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  report_type:  { type: String, enum: ["pdf","excel"], required: true },
  file_path:    { type: String, required: true },
  summary:      { type: String, default: null },
}, { timestamps: { createdAt: "created_at" } });

reportSchema.index({ case_id: 1 });

const Report = mongoose.model("Report", reportSchema);

const ReportModel = {
  async create({ caseId, generatedBy, reportType, filePath, summary }) {
    const doc = await Report.create({ case_id: caseId, generated_by: generatedBy, report_type: reportType, file_path: filePath, summary: summary || null });
    return doc._id.toString();
  },
  async listByCase(caseId) {
    return Report.find({ case_id: caseId }).sort({ created_at: -1 }).lean();
  },
  async listAll() {
    return Report.find()
      .populate("case_id", "case_number title")
      .populate("generated_by", "name")
      .sort({ created_at: -1 })
      .lean();
  },
  async findById(id) {
    return Report.findById(id).lean();
  },
};

module.exports = { ReportModel, Report };
