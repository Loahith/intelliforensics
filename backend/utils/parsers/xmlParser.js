// utils/parsers/xmlParser.js
const fs = require("fs");
const xml2js = require("xml2js");

function asArray(value) {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

async function parseXmlUfdr(filePath) {
  const raw = fs.readFileSync(filePath, "utf-8");
  const parser = new xml2js.Parser({ explicitArray: false, trim: true });
  let result;
  try { result = await parser.parseStringPromise(raw); } catch (err) { throw new Error(`Invalid XML file: ${err.message}`); }
  const root = result.ufdr || {};
  return {
    device_info: root.device_info || null,
    contacts: asArray(root.contacts && root.contacts.contact),
    calls: asArray(root.calls && root.calls.call),
    messages: asArray(root.messages && root.messages.message),
    locations: asArray(root.locations && root.locations.location),
    media_files: asArray(root.media_files && root.media_files.media),
    browser_history: asArray(root.browser_history && root.browser_history.entry),
  };
}

module.exports = { parseXmlUfdr };
