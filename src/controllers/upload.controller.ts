import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { prisma } from "../db.js"
import type {Video}  from "../../app/generated/prisma/client.js";

const uploadVideo = asyncHandler(async(req,res) => {
    const id = Number(req.params.id)

    const fileName = req.file?.filename;
    const title = req.body.title
    if(!id || id<0 || id>5 || !fileName){
        throw new ApiError(400,"Invalid User ID or Extension");
    }

    console.log("upload request for upload -> " , id)
    
    const video = await prisma.video.create({
        data: {
            title: title,
            url: fileName,
            userId: id,
            status: "PROCESSING"
        }
    });

    if(!video){
        throw new ApiError(400,"Something went wrong while uploading the Video");
    }

    return res.status(201).json(
        new ApiResponse(201,req.file, "Video uploaded successfully")
    );
})

export{
    uploadVideo
}