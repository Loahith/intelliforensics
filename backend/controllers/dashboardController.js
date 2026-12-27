// controllers/dashboardController.js
const { Case } = require("../models/caseModel");
const { Contact } = require("../models/contactModel");
const { Call } = require("../models/callModel");
const { Message } = require("../models/messageModel");
const { Location } = require("../models/locationModel");
const { Media } = require("../models/mediaModel");
const mongoose = require("mongoose");

async function getStats(req, res) {
  try {
    const isAdmin = req.user.role === "admin";
    const userId = new mongoose.Types.ObjectId(req.user.id);
    const caseFilter = isAdmin ? {} : { $or: [{ created_by: userId }, { assigned_to: userId }] };

    const cases = await Case.find(caseFilter).lean();
    const caseIds = cases.map((c) => c._id);

    const [totalContacts, totalCalls, totalMessages, totalLocations, totalMedia] = await Promise.all([
      Contact.countDocuments({ case_id: { $in: caseIds } }),
      Call.countDocuments({ case_id: { $in: caseIds } }),
      Message.countDocuments({ case_id: { $in: caseIds } }),
      Location.countDocuments({ case_id: { $in: caseIds } }),
      Media.countDocuments({ case_id: { $in: caseIds } }),
    ]);

    const callTrend = await Call.aggregate([
      { $match: { case_id: { $in: caseIds } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$call_time" } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
      { $project: { day: "$_id", count: 1, _id: 0 } },
    ]);

    const messageTrend = await Message.aggregate([
      { $match: { case_id: { $in: caseIds } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$sent_at" } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
      { $project: { day: "$_id", count: 1, _id: 0 } },
    ]);

    const avgRisk = cases.length ? cases.reduce((s, c) => s + (c.risk_score || 0), 0) / cases.length : 0;

    return res.status(200).json({
      success: true,
      data: {
        case_summary: {
          total_cases: cases.length,
          open_cases: cases.filter((c) => c.status === "open").length,
          in_progress_cases: cases.filter((c) => c.status === "in_progress").length,
          closed_cases: cases.filter((c) => c.status === "closed").length,
          avg_risk_score: Math.round(avgRisk * 100) / 100,
        },
        evidence_summary: { total_contacts: totalContacts, total_calls: totalCalls, total_messages: totalMessages, total_locations: totalLocations, total_media_files: totalMedia },
        charts: {
          call_trend: callTrend,
          message_trend: messageTrend,
          evidence_distribution: [
            { type: "Contacts", count: totalContacts },
            { type: "Calls", count: totalCalls },
            { type: "Messages", count: totalMessages },
            { type: "Locations", count: totalLocations },
            { type: "Media", count: totalMedia },
          ],
        },
      },
    });
  } catch (err) {
    console.error("getStats error:", err);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
}

module.exports = { getStats };
