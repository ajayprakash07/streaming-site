import { Router } from "express";
import { uploadVideoMulter } from "../middleware/multer.middleware.js";

const router = Router();

router.post("/upload/:id", uploadVideoMulter.single("video"), (req, res) => {
        const id = req.params.id
        console.log("upload request for upload -> " , id)
        console.log(req.file);

        res.status(200).json({
            success: true,
            message: "Video uploaded successfully",
            file: req.file
        });
    }
);

export default router;