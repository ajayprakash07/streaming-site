import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { prisma } from "../db.js"
import { Queue } from "bullmq";
import path from "node:path";
import type {Video}  from "../../app/generated/prisma/client.js";

export interface VideoJob{
    videoPath: string;
    videoId: string
}

const conversionQueue = new Queue<VideoJob>("conversion-queue", {
  connection: {
    host: "localhost",
    port: 6379,
  },
});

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

    console.log("Video details updated in Database");

    const baseDir: string = String.raw`D:\Streaming Site\Backend folder\videos\original`;

    const fullVideoPath: string = path.join(baseDir, fileName);

    const job = await conversionQueue.add("Video conversion for worker",{
        videoPath: fullVideoPath,
        videoId: String(video.id)
    });

    console.log("Job added to Conversion Queue ", job.id);

    return res.status(201).json(
        new ApiResponse(201,req.file, "Video uploaded successfully")
    );
});



export{
    uploadVideo
}