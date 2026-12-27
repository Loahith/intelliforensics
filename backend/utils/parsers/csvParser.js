// utils/parsers/csvParser.js
const fs = require("fs");
const { parse } = require("csv-parse/sync");

const VALID_EVIDENCE_TYPES = ["contacts","calls","messages","locations","media","browser_history"];

function parseCsvUfdr(filePath, evidenceType) {
  if (!VALID_EVIDENCE_TYPES.includes(evidenceType)) {
    throw new Error(`Invalid evidenceType "${evidenceType}". Must be one of: ${VALID_EVIDENCE_TYPES.join(", ")}`);
  }
  const raw = fs.readFileSync(filePath, "utf-8");
  let rows;
  try { rows = parse(raw, { columns: true, skip_empty_lines: true, trim: true }); } catch (err) { throw new Error(`Invalid CSV file: ${err.message}`); }
  const normalized = { device_info: null, contacts: [], calls: [], messages: [], locations: [], media_files: [], browser_history: [] };
  if (evidenceType === "media") normalized.media_files = rows;
  else normalized[evidenceType] = rows;
  return normalized;
}

module.exports = { parseCsvUfdr, VALID_EVIDENCE_TYPES };
