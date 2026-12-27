// models/activityLogModel.js
const mongoose = require("mongoose");

const activityLogSchema = new mongoose.Schema({
  user_id:    { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  case_id:    { type: mongoose.Schema.Types.ObjectId, ref: "Case", default: null },
  action:     { type: String, required: true },
  details:    { type: String, default: null },
  ip_address: { type: String, default: null },
}, { timestamps: { createdAt: "created_at" } });

activityLogSchema.index({ created_at: -1 });
activityLogSchema.index({ user_id: 1 });
activityLogSchema.index({ case_id: 1 });

const ActivityLog = mongoose.model("ActivityLog", activityLogSchema);

const ActivityLogModel = {
  async log({ userId = null, caseId = null, action, details = null, ipAddress = null }) {
    await ActivityLog.create({ user_id: userId || null, case_id: caseId || null, action, details, ip_address: ipAddress });
  },
  async listRecent(limit = 100) {
    return ActivityLog.find()
      .populate("user_id", "name")
      .populate("case_id", "case_number")
      .sort({ created_at: -1 })
      .limit(limit)
      .lean();
  },
};

module.exports = { ActivityLogModel, ActivityLog };
