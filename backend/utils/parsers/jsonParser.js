// utils/parsers/jsonParser.js
const fs = require("fs");

function parseJsonUfdr(filePath) {
  const raw = fs.readFileSync(filePath, "utf-8");
  let data;
  try { data = JSON.parse(raw); } catch (err) { throw new Error(`Invalid JSON file: ${err.message}`); }
  return {
    device_info: data.device_info || null,
    contacts: Array.isArray(data.contacts) ? data.contacts : [],
    calls: Array.isArray(data.calls) ? data.calls : [],
    messages: Array.isArray(data.messages) ? data.messages : [],
    locations: Array.isArray(data.locations) ? data.locations : [],
    media_files: Array.isArray(data.media_files) ? data.media_files : [],
    browser_history: Array.isArray(data.browser_history) ? data.browser_history : [],
  };
}

module.exports = { parseJsonUfdr };
