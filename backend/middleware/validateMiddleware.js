// middleware/validateMiddleware.js
const { body, validationResult } = require("express-validator");

const registerValidationRules = [
  body("name").trim().notEmpty().withMessage("Name is required").isLength({ max: 150 }),
  body("email").trim().isEmail().withMessage("Valid email is required").normalizeEmail(),
  body("password").isLength({ min: 8 }).withMessage("Password must be at least 8 characters").matches(/\d/).withMessage("Password must contain at least one number"),
  body("department").optional().trim().isLength({ max: 150 }),
  body("role").optional().isIn(["admin", "investigator"]).withMessage("Invalid role"),
];

const loginValidationRules = [
  body("email").trim().isEmail().withMessage("Valid email is required").normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required"),
];

function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: "Validation failed", errors: errors.array().map((e) => ({ field: e.path, message: e.msg })) });
  }
  next();
}

module.exports = { registerValidationRules, loginValidationRules, validate };
