// services/graphService.js
const { Contact } = require("../models/contactModel");
const { Call } = require("../models/callModel");
const { Message } = require("../models/messageModel");

async function buildRelationshipGraph(caseId) {
  const [contacts, calls, messages] = await Promise.all([
    Contact.find({ case_id: caseId }).lean(),
    Call.find({ case_id: caseId }).lean(),
    Message.find({ case_id: caseId }).lean(),
  ]);

  const callMap = {}, msgMap = {};
  for (const c of calls) { const k = c.contact_id?.toString(); if (k) callMap[k] = (callMap[k] || 0) + 1; }
  for (const m of messages) { const k = m.contact_id?.toString(); if (k) msgMap[k] = (msgMap[k] || 0) + 1; }

  const nodes = [{ id: "device-owner", type: "device", data: { label: "Device Owner (Subject)" } }];
  const edges = [];
  const keySuspects = [];

  for (const c of contacts) {
    const id = `contact-${c._id}`;
    const isSuspect = c.is_suspect || c.risk_score > 50;
    if (isSuspect) keySuspects.push(id);
    nodes.push({ id, type: "contact", data: { label: c.name || c.phone || `Contact`, phone: c.phone, isSuspect, riskScore: c.risk_score } });
    const callCount = callMap[c._id.toString()] || 0;
    const msgCount = msgMap[c._id.toString()] || 0;
    const weight = callCount + msgCount;
    if (weight > 0) {
      edges.push({ id: `edge-${c._id}`, source: "device-owner", target: id, label: `${callCount} calls, ${msgCount} msgs`, weight });
    }
  }

  return { nodes, edges, key_suspects: keySuspects };
}

module.exports = { buildRelationshipGraph };
