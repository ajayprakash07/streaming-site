import multer from "multer";
import path from "node:path";
import fs from "node:fs";
import crypto from "node:crypto";

const uploadDir = path.resolve("videos/original");

fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },

  filename: (_req, file, cb) => {
    const filename = Date.now() + crypto.randomUUID() + path.extname(file.originalname);
    cb(null, filename);
  },
});

export const uploadVideoMulter = multer({
  storage,
  limits: {
    fileSize: 100 * 1024 * 1024,
    files: 1,
  },

  fileFilter: (_req, file, cb) => {
    const allowedTypes = [
      "video/mp4",
      "video/mkv",
      "video/x-matroska",
      "video/webm",
    ];
    const ext = path.extname(file.originalname).toLowerCase();
    const allowedExts = [".mp4", ".mkv", ".webm"];

    if (allowedTypes.includes(file.mimetype) || allowedExts.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error("Unsupported video format (use .mp4, .mkv, or .webm)"));
    }
  },
});
