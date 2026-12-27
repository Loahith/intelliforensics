// models/contactModel.js
const mongoose = require("mongoose");

const contactSchema = new mongoose.Schema({
  case_id:    { type: mongoose.Schema.Types.ObjectId, ref: "Case", required: true },
  name:       { type: String, default: null },
  phone:      { type: String, default: null },
  email:      { type: String, default: null },
  is_suspect: { type: Boolean, default: false },
  risk_score: { type: Number, default: 0 },
  notes:      { type: String, default: null },
}, { timestamps: { createdAt: "created_at" } });

contactSchema.index({ case_id: 1 });
contactSchema.index({ case_id: 1, phone: 1 });

const Contact = mongoose.model("Contact", contactSchema);

const ContactModel = {
  async bulkInsert(caseId, contacts) {
    if (!contacts.length) return 0;
    const docs = contacts.map((c) => ({ case_id: caseId, name: c.name || null, phone: c.phone || null, email: c.email || null }));
    const result = await Contact.insertMany(docs, { ordered: false });
    return result.length;
  },
  async listByCase(caseId) {
    return Contact.find({ case_id: caseId }).sort({ name: 1 }).lean();
  },
  async findOrCreateByPhone(caseId, phone, name = null) {
    if (!phone) return null;
    const result = await Contact.findOneAndUpdate(
      { case_id: caseId, phone },
      { $setOnInsert: { case_id: caseId, phone, name } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    return result._id;
  },
};

module.exports = { ContactModel, Contact };
