// controllers/authController.js
const bcrypt = require("bcryptjs");
const { UserModel } = require("../models/userModel");
const { ActivityLogModel } = require("../models/activityLogModel");
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require("../utils/jwt");

const SALT_ROUNDS = 12;

async function register(req, res) {
  try {
    const { name, email, password, department, role } = req.body;
    const existing = await UserModel.findByEmail(email);
    if (existing) return res.status(409).json({ success: false, message: "Email already registered" });
    const safeRole = role === "admin" ? "investigator" : role || "investigator";
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const userId = await UserModel.create({ name, email, passwordHash, department, role: safeRole });
    await ActivityLogModel.log({ userId, action: "USER_REGISTERED", details: `New ${safeRole} account`, ipAddress: req.ip });
    const user = await UserModel.findById(userId);
    return res.status(201).json({ success: true, message: "Registration successful", data: { user } });
  } catch (err) {
    console.error("Register error:", err);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;
    const user = await UserModel.findByIdWithPassword ? await UserModel.findByEmail(email) : await UserModel.findByEmail(email);
    if (!user) return res.status(401).json({ success: false, message: "Invalid email or password" });
    if (!user.is_active) return res.status(403).json({ success: false, message: "Account deactivated. Contact admin." });
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      await ActivityLogModel.log({ userId: user._id, action: "LOGIN_FAILED", ipAddress: req.ip });
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }
    await UserModel.updateLastLogin(user._id);
    await ActivityLogModel.log({ userId: user._id, action: "LOGIN_SUCCESS", ipAddress: req.ip });
    const tokenPayload = { id: user._id.toString(), role: user.role, email: user.email };
    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);
    const { password_hash, ...safeUser } = user;
    return res.status(200).json({ success: true, message: "Login successful", data: { user: safeUser, accessToken, refreshToken } });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
}

async function refresh(req, res) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ success: false, message: "Refresh token required" });
    const decoded = verifyRefreshToken(refreshToken);
    const user = await UserModel.findById(decoded.id);
    if (!user || !user.is_active) return res.status(401).json({ success: false, message: "Invalid refresh token" });
    const accessToken = generateAccessToken({ id: user._id.toString(), role: user.role, email: user.email });
    return res.status(200).json({ success: true, data: { accessToken } });
  } catch (err) {
    return res.status(401).json({ success: false, message: "Invalid or expired refresh token" });
  }
}

async function getCurrentUser(req, res) {
  try {
    const user = await UserModel.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    return res.status(200).json({ success: true, data: { user } });
  } catch (err) {
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
}

module.exports = { register, login, refresh, getCurrentUser };
