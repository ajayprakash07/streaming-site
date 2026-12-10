import { Router } from "express";
import { DisLikeVideo, LikeVideo } from "../component-controllers/component.controller.js";
import { ValidateUserID,ValidateVideoID } from "../middleware/validate.middleware.js";

const router = Router();

router.post("/video/:videoId/user/:userId/Like",ValidateUserID,ValidateVideoID, LikeVideo);
router.post("/video/:videoId/user/:userId/RemoveLike",ValidateUserID, ValidateVideoID, DisLikeVideo);

export default router;