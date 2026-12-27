// services/analysis/behavioralAnalysis.js
const { Call } = require("../../models/callModel");
const { Message } = require("../../models/messageModel");
const { Location } = require("../../models/locationModel");
const { AiAnalysisModel } = require("../../models/aiAnalysisModel");

function distanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dLat/2)**2 + Math.cos((lat1*Math.PI)/180)*Math.cos((lat2*Math.PI)/180)*Math.sin(dLon/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

async function analyzeBehavior(caseId) {
  const [allCalls, allMessages, locations] = await Promise.all([
    Call.find({ case_id: caseId }).lean(),
    Message.find({ case_id: caseId }).lean(),
    Location.find({ case_id: caseId }).sort({ recorded_at: 1 }).lean(),
  ]);

  const nightCalls = allCalls.filter((c) => { const h = new Date(c.call_time).getHours(); return h >= 23 || h < 5; });
  const nightMessages = allMessages.filter((m) => { const h = new Date(m.sent_at).getHours(); return h >= 23 || h < 5; });

  const rapidChanges = [];
  for (let i = 1; i < locations.length; i++) {
    const prev = locations[i - 1];
    const curr = locations[i];
    const hours = (new Date(curr.recorded_at) - new Date(prev.recorded_at)) / 3600000;
    if (hours <= 0) continue;
    const dist = distanceKm(prev.latitude, prev.longitude, curr.latitude, curr.longitude);
    const speed = dist / hours;
    if (speed > 200) {
      rapidChanges.push({
        from: { address: prev.address, time: prev.recorded_at },
        to: { address: curr.address, time: curr.recorded_at },
        distance_km: Math.round(dist * 10) / 10,
        implied_speed_kmh: Math.round(speed),
      });
    }
  }

  const result = {
    night_time_calls: nightCalls.length,
    night_time_messages: nightMessages.length,
    night_time_activity_sample: [...nightCalls.slice(0, 5), ...nightMessages.slice(0, 5)],
    rapid_location_changes: rapidChanges,
    unusual_pattern_detected: nightCalls.length + nightMessages.length > 0 || rapidChanges.length > 0,
  };

  await AiAnalysisModel.save({ caseId, analysisType: "behavioral_analysis", resultJson: result });
  return result;
}

module.exports = { analyzeBehavior };
