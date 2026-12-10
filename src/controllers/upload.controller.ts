import fs from "node:fs/promises";
import path from "node:path";
import { Queue } from "bullmq";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { prisma } from "../db.js";

export interface VideoJob {
  videoPath: string;
  videoId: string;
}

const conversionQueue = new Queue<VideoJob>("conversion-queue", {
  connection: {
    host: "localhost",
    port: 6379,
  },
});

const uploadVideo = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const fileName = req.file?.filename;
  const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
  const description =
    typeof req.body.description === "string" && req.body.description.trim()
      ? req.body.description.trim()
      : null;

  if (!id || id < 1 || id > 5 || !fileName) {
    throw new ApiError(400, "Invalid User ID or Video file");
  }

  if (!title) {
    await fs.unlink(req.file!.path).catch(() => {});
    throw new ApiError(400, "Video title is required");
  }

  // Enforce 1 video per user cleanly before inserting
  const existingVideo = await prisma.video.findUnique({
    where: { userId: id },
  });
  if (existingVideo) {
    await fs.unlink(req.file!.path).catch(() => {});
    throw new ApiError(409, "You already have a video uploaded (limit: 1 video per user)");
  }

  console.log("upload request for upload -> ", id);

  const video = await prisma.video.create({
    data: {
      title,
      description,
      url: fileName,
      userId: id,
      status: "PROCESSING",
    },
  });

  if (!video) {
    throw new ApiError(500, "Something went wrong while uploading the Video");
  }

  console.log("Video details updated in Database");

  const baseDir = path.resolve("videos/original");
  const fullVideoPath = path.join(baseDir, fileName);

  const job = await conversionQueue.add("Video conversion for worker", {
    videoPath: fullVideoPath,
    videoId: String(video.id),
  });

  console.log("Job added to Conversion Queue ", job.id);

  return res
    .status(201)
    .json(new ApiResponse(201, { video, file: req.file }, "Video uploaded successfully"));
});

export { uploadVideo };
