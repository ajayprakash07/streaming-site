import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { prisma } from "../db.js"

const fetchVideoDetails = asyncHandler(async(req,res) =>{
    const videoId:number = Number(req.params.id);

    if(!videoId || videoId<0){
        return new ApiError(500,"Invalid Video ID");
    }

    const dbres = await prisma.video.findUnique({
        where : {id:videoId}
    })

    if(!dbres){
        return new ApiError(505 ,"Could not find video");
    }

    if(dbres.status!=="READY"){
        return new ApiError(400,"Video is in Queue for Processing");
    }

    console.log("video fetched Succesfully");
    
    return res.status(200).json(new ApiResponse(200,"Fetched Succesfully"),);
});

export{
    fetchVideoDetails
}