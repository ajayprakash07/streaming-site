import { Router } from "express";
import { uploadVideoMulter } from "../middleware/multer.middleware.js";
import { uploadVideo } from "../controllers/upload.controller.js";
import { fetchAllVideos, fetchVideoDetails } from "../controllers/fetch.controller.js";
import { authMiddleware, requireSelf } from "../middleware/auth.middleware.js";

const router = Router();

router.use(authMiddleware);
router.post("/upload/:id", requireSelf("id"), uploadVideoMulter.single("video"), uploadVideo);
router.get("/videos", fetchAllVideos);
router.get("/videos/:id", fetchVideoDetails);
router.get("/fetch/:id", fetchVideoDetails);

export default router;
