// models/caseModel.js
const mongoose = require("mongoose");

const caseSchema = new mongoose.Schema({
  case_number:   { type: String, required: true, unique: true },
  title:         { type: String, required: true },
  description:   { type: String, default: null },
  status:        { type: String, enum: ["open","in_progress","closed","archived"], default: "open" },
  priority:      { type: String, enum: ["low","medium","high","critical"], default: "medium" },
  created_by:    { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  assigned_to:   { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  device_info:   { type: String, default: null },
  ufdr_filename: { type: String, default: null },
  ufdr_file_type:{ type: String, enum: ["xml","json","csv",null], default: null },
  upload_status: { type: String, enum: ["pending","processing","completed","failed"], default: "pending" },
  risk_score:    { type: Number, default: 0 },
}, { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } });

const Case = mongoose.model("Case", caseSchema);

const CaseModel = {
  async create({ caseNumber, title, description, createdBy, priority, deviceInfo }) {
    const c = await Case.create({ case_number: caseNumber, title, description, created_by: createdBy, priority: priority || "medium", device_info: deviceInfo || null });
    return c._id.toString();
  },
  async findById(id) {
    return Case.findById(id).lean();
  },
  async findByCaseNumber(caseNumber) {
    return Case.findOne({ case_number: caseNumber }).lean();
  },
  async listForUser(userId, role) {
    if (role === "admin") return Case.find().sort({ created_at: -1 }).lean();
    return Case.find({ $or: [{ created_by: userId }, { assigned_to: userId }] }).sort({ created_at: -1 }).lean();
  },
  async listAll() {
    return Case.find().populate("created_by","name").populate("assigned_to","name").sort({ created_at: -1 }).lean();
  },
  async updateUploadInfo(id, { filename, fileType, status }) {
    await Case.findByIdAndUpdate(id, { ufdr_filename: filename, ufdr_file_type: fileType, upload_status: status });
  },
  async updateUploadStatus(id, status) {
    await Case.findByIdAndUpdate(id, { upload_status: status });
  },
  async updateRiskScore(id, riskScore) {
    await Case.findByIdAndUpdate(id, { risk_score: riskScore });
  },
  async updateStatus(id, status) {
    await Case.findByIdAndUpdate(id, { status });
  },
  async assignTo(id, userId) {
    await Case.findByIdAndUpdate(id, { assigned_to: userId });
  },
};

module.exports = { CaseModel, Case };
