import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { prisma } from "../db.js";

const LikeVideo = asyncHandler(async(req,res) => {
    const userId:number = Number(req.params.userId);
    const videoId:number = Number(req.params.videoId);

    const resp = await prisma.like.findUnique({
        where: {
            userId_videoId: {
            userId,
            videoId
        }
        }
    })

    if(resp){
        throw new ApiError(409,"Video Already Liked");
    }

    const updt = await prisma.like.create({
        data: {
            userId:userId,
            videoId:videoId
        }
    });

    if(!updt){
        throw new ApiError(500,"Something went Wrong while updating DB");
    }

    console.log("Video ",videoId," Liked by User ",userId);

    return res.status(201).json(new ApiResponse(201,"Video Liked Successfully"));

});

const DisLikeVideo = asyncHandler(async(req,res) => {
    const userId:number = Number(req.params.userId);
    const videoId:number = Number(req.params.videoId);

    const resp = await prisma.like.findUnique({
        where: {
            userId_videoId: {
            userId,
            videoId
        }
        }
    })

    if(!resp){
        throw new ApiError(409,"Video Already Disliked");
    }

    const resp1 = await prisma.like.delete({
        where: {
            userId_videoId: {
            userId,
            videoId
        }
        }
    });

    console.log("Video ",videoId," Disliked by User ",userId);

    return res.status(201).json(new ApiResponse(201,"Video Disliked Successfully"));
});


export{
    LikeVideo,
    DisLikeVideo
}