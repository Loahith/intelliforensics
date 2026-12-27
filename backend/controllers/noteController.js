// controllers/noteController.js
const { NoteModel } = require("../models/noteModel");
const { ActivityLogModel } = require("../models/activityLogModel");

// POST /api/cases/:caseId/notes
async function createNote(req, res) {
  try {
    const { evidenceType, evidenceId, noteText } = req.body;
    if (!evidenceType || !evidenceId || !noteText?.trim()) {
      return res.status(400).json({ success: false, message: "evidenceType, evidenceId, and noteText are required" });
    }
    const noteId = await NoteModel.create({
      caseId: req.params.caseId,
      evidenceType,
      evidenceId,
      noteText: noteText.trim(),
      createdBy: req.user.id,
    });
    await ActivityLogModel.log({ userId: req.user.id, caseId: req.params.caseId, action: "NOTE_ADDED", details: `Note on ${evidenceType} ${evidenceId}`, ipAddress: req.ip });
    return res.status(201).json({ success: true, message: "Note added", data: { noteId } });
  } catch (err) {
    console.error("createNote error:", err);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
}

// GET /api/cases/:caseId/notes?evidenceType=&evidenceId=
async function getNotes(req, res) {
  try {
    const { evidenceType, evidenceId } = req.query;
    let notes;
    if (evidenceType && evidenceId) {
      notes = await NoteModel.listByEvidence(evidenceType, evidenceId);
    } else {
      notes = await NoteModel.listByCase(req.params.caseId);
    }
    return res.status(200).json({ success: true, data: { notes } });
  } catch (err) {
    console.error("getNotes error:", err);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
}

// DELETE /api/cases/:caseId/notes/:noteId
async function deleteNote(req, res) {
  try {
    const deleted = await NoteModel.deleteById(req.params.noteId, req.user.id);
    if (!deleted) return res.status(404).json({ success: false, message: "Note not found or not yours" });
    return res.status(200).json({ success: true, message: "Note deleted" });
  } catch (err) {
    console.error("deleteNote error:", err);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
}

module.exports = { createNote, getNotes, deleteNote };
