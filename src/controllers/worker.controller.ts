import { Worker, Job } from "bullmq";
import type { VideoJob } from "./upload.controller.js";
import { processUploadedVideo } from "./video.controllers.js";
import { prisma } from "../db.js";

const worker = new Worker<VideoJob>("conversion-queue", workerFunction, {
  connection: {
    host: "localhost",
    port: 6379,
  },
});

async function workerFunction(job: Job<VideoJob>) {
  console.log("Recieved Processing Job ", job.id);
  const res = await processUploadedVideo(job.data.videoPath, job.data.videoId);

  console.log("Conversion completed for video ", res.videoId);
  console.log("converted to resolutions -> ", res.generatedResolutions);
  const resolutionStrings: string[] = res.generatedResolutions.map(String);
  const dir: string = `/pvt_bcknd/videos/${job.data.videoId}/master.m3u8`;

  await prisma.video.update({
    where: {
      id: Number(job.data.videoId),
    },
    data: {
      url: dir,
      resolution: resolutionStrings,
      duration: Math.round(res.details.duration),
      status: "READY",
    },
  });

  console.log("Database Updated");
}

worker.on("failed", async (job, err) => {
  console.error(`Job ${job?.id} failed:`, err);
  if (job?.data?.videoId) {
    await prisma.video
      .update({
        where: { id: Number(job.data.videoId) },
        data: { status: "FAILED" },
      })
      .catch(() => {});
  }
});
