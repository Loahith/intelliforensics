// routes/graphRoutes.js
const express = require("express");
const router = express.Router({ mergeParams: true });
const { getGraph } = require("../controllers/graphController");
const { authenticate } = require("../middleware/authMiddleware");

router.use(authenticate);
router.get("/", getGraph);

module.exports = router;
