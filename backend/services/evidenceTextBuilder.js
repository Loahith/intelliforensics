// services/evidenceTextBuilder.js
const { ContactModel } = require("../models/contactModel");
const { CallModel } = require("../models/callModel");
const { MessageModel } = require("../models/messageModel");
const { LocationModel } = require("../models/locationModel");
const { MediaModel } = require("../models/mediaModel");
const { BrowserHistoryModel } = require("../models/browserHistoryModel");

async function buildEvidenceChunks(caseId) {
  const [contacts, calls, messages, locations, media, browserHistory] = await Promise.all([
    ContactModel.listByCase(caseId),
    CallModel.listByCase(caseId),
    MessageModel.listByCase(caseId),
    LocationModel.listByCase(caseId),
    MediaModel.listByCase(caseId),
    BrowserHistoryModel.listByCase(caseId),
  ]);

  const contactById = new Map(contacts.map((c) => [c._id.toString(), c]));
  const chunks = [];

  for (const c of contacts) {
    chunks.push({ text: `Contact: ${c.name || "Unknown"}, phone ${c.phone || "N/A"}, email ${c.email || "N/A"}.`, metadata: { type: "contact", id: c._id.toString() } });
  }
  for (const call of calls) {
    const contact = contactById.get(call.contact_id?.toString());
    chunks.push({ text: `Call: ${call.call_type} call with ${contact?.name || call.phone_number || "unknown"} on ${call.call_time}, duration ${call.duration_secs} seconds.`, metadata: { type: "call", id: call._id.toString() } });
  }
  for (const msg of messages) {
    const contact = contactById.get(msg.contact_id?.toString());
    chunks.push({ text: `Message (${msg.platform}, ${msg.direction}) with ${contact?.name || "unknown"} on ${msg.sent_at}: "${msg.content || ""}"${msg.is_flagged ? ` [FLAGGED: ${msg.flagged_reason}]` : ""}`, metadata: { type: "message", id: msg._id.toString(), flagged: !!msg.is_flagged } });
  }
  for (const loc of locations) {
    chunks.push({ text: `Location visited: ${loc.address || `${loc.latitude},${loc.longitude}`} at ${loc.recorded_at}.`, metadata: { type: "location", id: loc._id.toString() } });
  }
  for (const m of media) {
    chunks.push({ text: `Media file: ${m.file_name} (${m.file_type}), created ${m.created_at_device || "unknown date"}.`, metadata: { type: "media", id: m._id.toString() } });
  }
  for (const b of browserHistory) {
    chunks.push({ text: `Browser history: visited "${b.title || b.url}" at ${b.visited_at}.`, metadata: { type: "browser_history", id: b._id.toString() } });
  }

  return chunks;
}

module.exports = { buildEvidenceChunks };
