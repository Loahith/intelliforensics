// middleware/uploadMiddleware.js
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { v4: uuidv4 } = require("uuid");

const UPLOAD_DIR = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const ALLOWED_EXTENSIONS = [".xml", ".json", ".csv"];
const ALLOWED_MIMETYPES = ["application/xml","text/xml","application/json","text/csv","application/vnd.ms-excel","text/plain"];

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => cb(null, `${uuidv4()}${path.extname(file.originalname).toLowerCase()}`),
});

function fileFilter(req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(ext)) return cb(new Error(`Invalid file extension "${ext}". Allowed: .xml, .json, .csv`));
  if (!ALLOWED_MIMETYPES.includes(file.mimetype)) return cb(new Error(`Invalid file type "${file.mimetype}"`));
  cb(null, true);
}

const upload = multer({ storage, fileFilter, limits: { fileSize: 50 * 1024 * 1024 } });

module.exports = { upload, UPLOAD_DIR };
