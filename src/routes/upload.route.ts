import { Router } from "express";
import { uploadVideoMulter } from "../middleware/multer.middleware.js";

const router = Router();

router.post("/upload", uploadVideoMulter.single("video"), (req, res) => {
        console.log(req.file);

        res.status(200).json({
            success: true,
            message: "Video uploaded successfully",
            file: req.file
        });
    }
);

export default router;