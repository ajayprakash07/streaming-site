import { prisma } from "../db.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

async function UserData(){
    const user = await prisma.user.findMany(
        {select: {
            id: true,
            username: true,
        },
    })

    if(!user){
        throw new ApiError(400,"Something went wrong while fetching User");
    }
    console.log(user);
}

async function VideoData(){
    const video = await prisma.video.findMany(
        {select: {
            id: true,
            resolution: true,
            title: true,
            url: true,
            status: true,
            likes: true
        },
    })

    if(!video){
        throw new ApiError(400,"Something went wrong while fetching User");
    }
    console.log(video);
}

VideoData();