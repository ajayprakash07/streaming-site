import { Router } from "express";
import { uploadVideoMulter } from "../middleware/multer.middleware.js";
import { uploadVideo } from "../controllers/upload.controller.js";

const router = Router();

router.post("/upload/:id", uploadVideoMulter.single("video"), uploadVideo);

export default router;