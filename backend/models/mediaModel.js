// models/mediaModel.js
const mongoose = require("mongoose");

const mediaSchema = new mongoose.Schema({
  case_id:          { type: mongoose.Schema.Types.ObjectId, ref: "Case", required: true },
  file_name:        { type: String, required: true },
  file_type:        { type: String, enum: ["image","video","document","audio","other"], default: "other" },
  file_path:        { type: String, required: true },
  file_size_kb:     { type: Number, default: null },
  created_at_device:{ type: Date, default: null },
  hash_sha256:      { type: String, default: null },
  is_flagged:       { type: Boolean, default: false },
}, { timestamps: { createdAt: "uploaded_at" } });

mediaSchema.index({ case_id: 1 });

const Media = mongoose.model("Media", mediaSchema);

const VALID_FILE_TYPES = ["image","video","document","audio","other"];

const MediaModel = {
  async bulkInsert(caseId, mediaFiles) {
    if (!mediaFiles.length) return { inserted: 0, skipped: 0 };
    const docs = [];
    let skipped = 0;
    for (const m of mediaFiles) {
      if (!m.file_name) { skipped++; continue; }
      docs.push({
        case_id: caseId,
        file_name: m.file_name,
        file_type: VALID_FILE_TYPES.includes(m.file_type) ? m.file_type : "other",
        file_path: m.file_path || `metadata-only/${m.file_name}`,
        file_size_kb: Number(m.file_size_kb) || null,
        created_at_device: m.created_at_device && !isNaN(Date.parse(m.created_at_device)) ? new Date(m.created_at_device) : null,
        hash_sha256: m.hash_sha256 || null,
      });
    }
    if (!docs.length) return { inserted: 0, skipped };
    const result = await Media.insertMany(docs, { ordered: false });
    return { inserted: result.length, skipped };
  },
  async listByCase(caseId) {
    return Media.find({ case_id: caseId }).sort({ uploaded_at: -1 }).lean();
  },
};

module.exports = { MediaModel, Media };
