import fs from "node:fs";
import path from "node:path";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { prisma } from "../db.js";

const PROCESSED_DIR = path.resolve("videos/processed");

function formatVideo(
  video: {
    id: number;
    title: string;
    description: string | null;
    duration: number | null;
    url: string;
    resolution: string[];
    status: string;
    createdAt: Date;
    userId: number;
    user: { id: number; username: string };
    likes: { userId: number }[];
  },
  currentUserId?: number
) {
  const thumbPath = path.join(PROCESSED_DIR, String(video.id), "thumb.jpg");
  const thumbnailUrl = fs.existsSync(thumbPath)
    ? `/pvt_bcknd/videos/${video.id}/thumb.jpg`
    : null;

  return {
    id: video.id,
    title: video.title,
    description: video.description,
    duration: video.duration,
    url: video.url,
    resolution: video.resolution,
    status: video.status,
    createdAt: video.createdAt,
    userId: video.userId,
    username: video.user.username,
    likesCount: video.likes.length,
    likedByMe: currentUserId
      ? video.likes.some((like) => like.userId === currentUserId)
      : false,
    thumbnailUrl,
  };
}

const fetchAllVideos = asyncHandler(async (req, res) => {
  const videos = await prisma.video.findMany({
    include: {
      user: { select: { id: true, username: true } },
      likes: { select: { userId: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const payload = videos.map((v) => formatVideo(v, req.userId));
  return res
    .status(200)
    .json(new ApiResponse(200, payload, "Videos fetched successfully"));
});

const fetchVideoDetails = asyncHandler(async (req, res) => {
  const videoId = Number(req.params.id);

  if (!Number.isInteger(videoId) || videoId <= 0) {
    throw new ApiError(400, "Invalid Video ID");
  }

  const dbres = await prisma.video.findUnique({
    where: { id: videoId },
    include: {
      user: { select: { id: true, username: true } },
      likes: { select: { userId: true } },
    },
  });

  if (!dbres) {
    throw new ApiError(404, "Could not find video");
  }

  const payload = formatVideo(dbres, req.userId);
  return res
    .status(200)
    .json(new ApiResponse(200, payload, "Fetched Successfully"));
});

export { fetchAllVideos, fetchVideoDetails };
