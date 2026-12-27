// controllers/graphController.js
const { buildRelationshipGraph } = require("../services/graphService");

async function getGraph(req, res) {
  try {
    const graph = await buildRelationshipGraph(req.params.caseId);
    return res.status(200).json({ success: true, data: graph });
  } catch (err) {
    console.error("getGraph error:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
}

module.exports = { getGraph };
