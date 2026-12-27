// services/analysis/communicationAnalysis.js
const { Contact } = require("../../models/contactModel");
const { Call } = require("../../models/callModel");
const { Message } = require("../../models/messageModel");
const { AiAnalysisModel } = require("../../models/aiAnalysisModel");

async function analyzeCommunication(caseId) {
  const [contacts, calls, messages] = await Promise.all([
    Contact.find({ case_id: caseId }).lean(),
    Call.find({ case_id: caseId }).lean(),
    Message.find({ case_id: caseId }).lean(),
  ]);

  // Build interaction maps
  const callMap = {};
  const messageMap = {};
  for (const c of calls) {
    const key = c.contact_id ? c.contact_id.toString() : null;
    if (key) callMap[key] = (callMap[key] || 0) + 1;
  }
  for (const m of messages) {
    const key = m.contact_id ? m.contact_id.toString() : null;
    if (key) messageMap[key] = (messageMap[key] || 0) + 1;
  }

  // Most contacted
  const mostContacted = contacts.map((c) => {
    const id = c._id.toString();
    const call_count = callMap[id] || 0;
    const message_count = messageMap[id] || 0;
    return { id, name: c.name, phone: c.phone, call_count, message_count, total_interactions: call_count + message_count };
  }).filter((c) => c.total_interactions > 0).sort((a, b) => b.total_interactions - a.total_interactions).slice(0, 10);

  // Daily volume for spike detection
  const volumeMap = {};
  for (const c of calls) {
    const day = c.call_time.toISOString().slice(0, 10);
    volumeMap[day] = (volumeMap[day] || 0) + 1;
  }
  for (const m of messages) {
    const day = m.sent_at.toISOString().slice(0, 10);
    volumeMap[day] = (volumeMap[day] || 0) + 1;
  }
  const dailyVolume = Object.entries(volumeMap).sort().map(([day, count]) => ({ day, count }));

  // Spike detection
  const counts = dailyVolume.map((d) => d.count);
  const mean = counts.length ? counts.reduce((a, b) => a + b, 0) / counts.length : 0;
  const variance = counts.length ? counts.reduce((s, c) => s + Math.pow(c - mean, 2), 0) / counts.length : 0;
  const threshold = mean + 1.5 * Math.sqrt(variance);
  const spikes = dailyVolume.filter((d) => d.count > threshold && threshold > 0);

  // Hidden frequent contacts: no name but high interaction
  const hiddenFrequent = mostContacted.filter((c) => !c.name && c.total_interactions >= 2);

  const result = { most_contacted: mostContacted, daily_volume: dailyVolume, communication_spikes: spikes, hidden_frequent_contacts: hiddenFrequent };

  await AiAnalysisModel.save({ caseId, analysisType: "communication_analysis", resultJson: result });
  return result;
}

module.exports = { analyzeCommunication };
