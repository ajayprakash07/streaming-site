import { Router } from "express";
import { uploadVideoMulter } from "../middleware/multer.middleware.js";
import { uploadVideo } from "../controllers/upload.controller.js";
import { fetchVideoDetails } from "../controllers/fetch.controller.js";
import { DisLikeVideo, LikeVideo } from "../component-controllers/component.controller.js";

const router = Router();

router.post("/upload/:id", uploadVideoMulter.single("video"), uploadVideo);
router.get("/fetch/:id", fetchVideoDetails); //to be moved later 
router.post("/video/:videoId/user/:userId/Like",LikeVideo);
router.post("/video/:videoId/user/:userId/RemoveLike",DisLikeVideo);

export default router;