// models/locationModel.js
const mongoose = require("mongoose");

const locationSchema = new mongoose.Schema({
  case_id:     { type: mongoose.Schema.Types.ObjectId, ref: "Case", required: true },
  latitude:    { type: Number, required: true },
  longitude:   { type: Number, required: true },
  address:     { type: String, default: null },
  recorded_at: { type: Date, required: true },
  source:      { type: String, default: null },
}, { timestamps: { createdAt: "created_at" } });

locationSchema.index({ case_id: 1 });
locationSchema.index({ case_id: 1, recorded_at: 1 });

const Location = mongoose.model("Location", locationSchema);

const LocationModel = {
  async bulkInsert(caseId, locations) {
    if (!locations.length) return { inserted: 0, skipped: 0 };
    const docs = [];
    let skipped = 0;
    for (const l of locations) {
      const lat = Number(l.latitude);
      const lng = Number(l.longitude);
      if (isNaN(lat) || isNaN(lng) || !l.recorded_at || isNaN(Date.parse(l.recorded_at))) { skipped++; continue; }
      docs.push({ case_id: caseId, latitude: lat, longitude: lng, address: l.address || null, recorded_at: new Date(l.recorded_at), source: l.source || null });
    }
    if (!docs.length) return { inserted: 0, skipped };
    const result = await Location.insertMany(docs, { ordered: false });
    return { inserted: result.length, skipped };
  },
  async listByCase(caseId) {
    return Location.find({ case_id: caseId }).sort({ recorded_at: 1 }).lean();
  },
};

module.exports = { LocationModel, Location };
