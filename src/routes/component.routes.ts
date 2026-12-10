import { Router } from "express";
import { DisLikeVideo, LikeVideo } from "../component-controllers/component.controller.js";
import { ValidateUserID,ValidateVideoID } from "../middleware/validate.middleware.js";
import { authMiddleware,requireSelf } from "../middleware/auth.middleware.js";

const router = Router();


router.use(authMiddleware);
router.post("/video/:videoId/user/:userId/Like",requireSelf("userId"),ValidateUserID,ValidateVideoID, LikeVideo);
router.post("/video/:videoId/user/:userId/RemoveLike",requireSelf("userId"),ValidateUserID, ValidateVideoID, DisLikeVideo);

export default router;