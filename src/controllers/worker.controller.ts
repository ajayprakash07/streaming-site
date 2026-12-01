import { Worker, Job, asyncSend } from "bullmq";
import type { VideoJob } from "./upload.controller.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { processUploadedVideo } from "./video.controllers.js";
import { prisma } from "../db.js";
import { ApiError } from "../utils/ApiError.js";


const worker = new Worker<VideoJob>("conversion-queue", workerFunction,
    {connection: {
      host: "localhost",
      port: 6379,
    }});

async function workerFunction(job: Job<VideoJob>){
    console.log("Recieved Processing Job ", job.id);
    const res = await processUploadedVideo(job.data.videoPath,job.data.videoId);
    
    console.log("Conversion completed for video " ,res.videoId);
    console.log("converted to resolutions -> " ,res.generatedResolutions);
    const resolutionStrings: string[] = res.generatedResolutions.map(String);

    const db = await prisma.video.update({
        where: {
            id: Number(job.data.videoId),
        },
        data: {
            resolution: resolutionStrings,
            duration: res.details.duration,
        },
        });
    
    console.log("db Updated");
    console.log("==================");
}

worker.on("failed", (job, err) => {
  console.error(`Job ${job?.id} failed:`, err);
});