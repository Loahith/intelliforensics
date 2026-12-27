// routes/noteRoutes.js
const express = require("express");
const router = express.Router({ mergeParams: true });
const { createNote, getNotes, deleteNote } = require("../controllers/noteController");
const { authenticate } = require("../middleware/authMiddleware");

router.use(authenticate);
router.post("/", createNote);
router.get("/", getNotes);
router.delete("/:noteId", deleteNote);

module.exports = router;
