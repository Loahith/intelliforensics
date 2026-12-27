// controllers/searchController.js
const { keywordSearch, semanticSearch } = require("../services/searchService");

async function search(req, res) {
  try {
    const { keyword, contact, dateFrom, dateTo, callType, platform } = req.query;
    const results = await keywordSearch(req.params.caseId, { keyword, contact, dateFrom, dateTo, callType, platform });
    return res.status(200).json({ success: true, data: results });
  } catch (err) {
    console.error("search error:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
}

async function semanticSearchHandler(req, res) {
  try {
    const { query } = req.body;
    if (!query?.trim()) return res.status(400).json({ success: false, message: "query is required" });
    const results = await semanticSearch(req.params.caseId, query);
    return res.status(200).json({ success: true, data: { results } });
  } catch (err) {
    console.error("semanticSearch error:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
}

module.exports = { search, semanticSearchHandler };
