// models/aiAnalysisModel.js
const mongoose = require("mongoose");

const aiAnalysisSchema = new mongoose.Schema({
  case_id:          { type: mongoose.Schema.Types.ObjectId, ref: "Case", required: true },
  analysis_type:    { type: String, enum: ["communication_analysis","suspicious_activity","behavioral_analysis","timeline_reconstruction","risk_scoring","chatbot_query"], required: true },
  input_summary:    { type: String, default: null },
  result_json:      { type: mongoose.Schema.Types.Mixed, required: true },
  confidence_score: { type: Number, default: null },
}, { timestamps: { createdAt: "created_at" } });

aiAnalysisSchema.index({ case_id: 1, analysis_type: 1 });

const AiAnalysis = mongoose.model("AiAnalysis", aiAnalysisSchema);

const AiAnalysisModel = {
  async save({ caseId, analysisType, inputSummary, resultJson, confidenceScore = null }) {
    const doc = await AiAnalysis.create({ case_id: caseId, analysis_type: analysisType, input_summary: inputSummary || null, result_json: resultJson, confidence_score: confidenceScore });
    return doc._id.toString();
  },
  async latestByType(caseId, analysisType) {
    return AiAnalysis.findOne({ case_id: caseId, analysis_type: analysisType }).sort({ created_at: -1 }).lean();
  },
  async listByCase(caseId) {
    return AiAnalysis.find({ case_id: caseId }).sort({ created_at: -1 }).lean();
  },
  async countByType() {
    return AiAnalysis.aggregate([
      { $group: { _id: "$analysis_type", run_count: { $sum: 1 }, last_run: { $max: "$created_at" } } },
      { $sort: { run_count: -1 } },
    ]);
  },
  async totalCount() {
    return AiAnalysis.countDocuments();
  },
};

module.exports = { AiAnalysisModel, AiAnalysis };
