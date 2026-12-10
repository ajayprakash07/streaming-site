import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { prisma } from "../db.js";

const ValidateUserID = asyncHandler(async(req,res,next) => {
    const userId:number = Number(req.params.userId);

    if(!userId || userId<0 ){
        throw new ApiError(500, "Invalid User id");
    }

    const resUser = await prisma.user.findUnique({
        where :{id:userId}
    });

    if(!resUser){
        throw new ApiError(404,"User does not exist");
    }

    next()
});

const ValidateVideoID = asyncHandler(async(req,res,next) => {
    const videoId:number = Number(req.params.videoId);

    if(!videoId || videoId<0){
        throw new ApiError(500, "Invalid Video id");
    }

    const resVideo = await prisma.video.findUnique({
        where:{id:videoId}
    })

    if(!resVideo){
        throw new ApiError(404,"Video Does not exist");
    }

    next();
});

export{
    ValidateUserID,
    ValidateVideoID
}