// services/analysis/timelineReconstruction.js
const { Call } = require("../../models/callModel");
const { Message } = require("../../models/messageModel");
const { Location } = require("../../models/locationModel");
const { Media } = require("../../models/mediaModel");
const { BrowserHistory } = require("../../models/browserHistoryModel");
const { AiAnalysisModel } = require("../../models/aiAnalysisModel");

async function reconstructTimeline(caseId) {
  const [calls, messages, locations, media, browserHistory] = await Promise.all([
    Call.find({ case_id: caseId }).lean(),
    Message.find({ case_id: caseId }).lean(),
    Location.find({ case_id: caseId }).lean(),
    Media.find({ case_id: caseId, created_at_device: { $ne: null } }).lean(),
    BrowserHistory.find({ case_id: caseId }).lean(),
  ]);

  const timeline = [
    ...calls.map((c) => ({ type: "call", event_time: c.call_time, description: `${c.call_type} call - ${c.phone_number || "unknown"}`, ref_id: c._id })),
    ...messages.map((m) => ({ type: "message", event_time: m.sent_at, description: `${m.platform} (${m.direction}): ${(m.content || "").slice(0, 80)}`, ref_id: m._id })),
    ...locations.map((l) => ({ type: "location", event_time: l.recorded_at, description: `Visited ${l.address || `${l.latitude},${l.longitude}`}`, ref_id: l._id })),
    ...media.map((m) => ({ type: "media", event_time: m.created_at_device, description: `Media created: ${m.file_name}`, ref_id: m._id })),
    ...browserHistory.map((b) => ({ type: "browser_history", event_time: b.visited_at, description: `Visited site: ${b.title || b.url}`, ref_id: b._id })),
  ].sort((a, b) => new Date(a.event_time) - new Date(b.event_time));

  const result = { timeline, total_events: timeline.length };
  await AiAnalysisModel.save({ caseId, analysisType: "timeline_reconstruction", resultJson: result });
  return result;
}

module.exports = { reconstructTimeline };
