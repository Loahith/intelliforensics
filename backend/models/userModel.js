// models/userModel.js
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name:          { type: String, required: true, maxlength: 150 },
  email:         { type: String, required: true, unique: true, maxlength: 150 },
  password_hash: { type: String, required: true },
  department:    { type: String, default: null },
  role:          { type: String, enum: ["admin", "investigator"], default: "investigator" },
  is_active:     { type: Boolean, default: true },
  last_login_at: { type: Date, default: null },
}, { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } });

const User = mongoose.model("User", userSchema);

const UserModel = {
  async findByEmail(email) {
    return User.findOne({ email }).lean();
  },
  async findById(id) {
    return User.findById(id).select("-password_hash").lean();
  },
  async findByIdWithPassword(id) {
    return User.findById(id).lean();
  },
  async create({ name, email, passwordHash, department, role }) {
    const user = await User.create({ name, email, password_hash: passwordHash, department, role: role || "investigator" });
    return user._id.toString();
  },
  async updateLastLogin(id) {
    await User.findByIdAndUpdate(id, { last_login_at: new Date() });
  },
  async listAll() {
    return User.find().select("-password_hash").sort({ created_at: -1 }).lean();
  },
  async setActiveStatus(id, isActive) {
    await User.findByIdAndUpdate(id, { is_active: isActive });
  },
};

module.exports = { UserModel, User };
