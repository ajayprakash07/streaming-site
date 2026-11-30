import multer from "multer";
import path from "node:path";
import fs from "node:fs";

const uploadDir = path.resolve("videos/original");

fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },

    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname);

        cb(null, `${Date.now()}-${crypto.randomUUID()}${extension}`);
    }
});

export const uploadVideoMulter = multer({
    storage,

    limits: {
        fileSize: 100 * 1024 * 1024,
        files: 1
    },

    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            "video/mp4",
            "video/mkv"
        ];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Unsupported video format"));
        }
    }
});