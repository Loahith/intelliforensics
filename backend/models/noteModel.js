// models/noteModel.js
const mongoose = require("mongoose");

const noteSchema = new mongoose.Schema({
  case_id:       { type: mongoose.Schema.Types.ObjectId, ref: "Case", required: true },
  evidence_type: { type: String, enum: ["call","message","location","media","browser_history","contact"], required: true },
  evidence_id:   { type: String, required: true },
  note_text:     { type: String, required: true },
  created_by:    { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
}, { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } });

noteSchema.index({ case_id: 1 });
noteSchema.index({ evidence_type: 1, evidence_id: 1 });

const Note = mongoose.model("Note", noteSchema);

const NoteModel = {
  async create({ caseId, evidenceType, evidenceId, noteText, createdBy }) {
    const doc = await Note.create({ case_id: caseId, evidence_type: evidenceType, evidence_id: evidenceId, note_text: noteText, created_by: createdBy });
    return doc._id.toString();
  },
  async listByEvidence(evidenceType, evidenceId) {
    return Note.find({ evidence_type: evidenceType, evidence_id: evidenceId })
      .populate("created_by", "name")
      .sort({ created_at: -1 })
      .lean();
  },
  async listByCase(caseId) {
    return Note.find({ case_id: caseId })
      .populate("created_by", "name")
      .sort({ created_at: -1 })
      .lean();
  },
  async deleteById(id, userId) {
    return Note.findOneAndDelete({ _id: id, created_by: userId });
  },
};

module.exports = { NoteModel, Note };
