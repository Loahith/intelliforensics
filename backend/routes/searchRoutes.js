// routes/searchRoutes.js
const express = require("express");
const router = express.Router({ mergeParams: true });
const { search, semanticSearchHandler } = require("../controllers/searchController");
const { authenticate } = require("../middleware/authMiddleware");

router.use(authenticate);
router.get("/", search);
router.post("/semantic", semanticSearchHandler);

module.exports = router;
