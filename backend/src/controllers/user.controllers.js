import {asyncHandler} from "../utils/asyncHandler.js"
import { ApiError } from "../utils/ApiError.js";
import { User } from "../models/user.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import jwt from "jsonwebtoken"
import { json } from "express";

import { param } from "framer-motion/client";
import mongoose from "mongoose";

const generateAccessTokenAndRefreshToken = async (userId) => {
  try {
    const user = await User.findById(userId)

    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken ();
    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
  } catch (error) {
   

    throw new Error("Something Went Wrong While Generating Refresh Token and Access Token");
  }
};



const registerUser = asyncHandler( async (req, res)=>{
const {FullName, email, username, password } = req.body
    
/////////////////////////////////////////////////////////////////////i
  ////  Fullname required
    // if (FullName === "") {
    //     throw new ApiError(400,"Fullname is required" );
    // }
    // //username is required
    // if (username === "") {
    //   throw new ApiError(400,"username is required");
    // } 
    // //email is required
    // if (email === "") { 
    //   throw new ApiError(400,"email is required");
    // } 
    // // password is required
    // if (password == "") {
    //     throw new Error(400,"password is required");
        
    // }   
    
    if (
        [email, username, FullName, password].map( (fiald)=>
        fiald?.trim()==="")
    ) {        
    } else {
        throw new ApiError(400,"All fiald are requirde");
        
    }

//////////////////////////////////already Exsited///////////////////////////////////////////    
   const existedUser = await User.findOne({
        $or:[{username},{email}]
    })
    if (existedUser) {
        throw new ApiError(405,"User with username or email already exsited")
        }
//////////////////////////////////////////////////////////////////////////////


       const avatarLocalPath = req.files?.avatar[0]?.path;
      //  const coverImageLocalPath = req.files?.coverImage[0]?.path;

       
    let coverImageLocalPath;
    if (req.files && Array.isArray(req.files.coverImage) && req.files.coverImage.length > 0) {
        coverImageLocalPath = req.files.coverImage[0].path
    }

       if (!avatarLocalPath) {
            throw new ApiError(400,"Avatar file is required");    
       }

      //  if (!coverImageLocalPath) {
      //       throw new ApiError(400,"CoverImage file is required");
      //  } 

      // controllers/user.controllers.js

  


// //////////////////////////////uploadoncloudinary 1.avatar 2.coverigame /////////////////////////////////////////////////////////////
       console.log(req.files);
        const avatar = await uploadOnCloudinary(avatarLocalPath)
       const coverImage = await uploadOnCloudinary(coverImageLocalPath)

       if (!avatar) {
        throw new ApiError(400,"Avatar file is required");
      
        }





//////////////////create the user/////////////////////////////////////////
        const user = await User.create({
            FullName,
            username: username.toLowerCase(),
            avatar: avatar.url,
            coverImage: coverImage?.url || "",
            email,
            password,
            
        })
///////////////////////remove the password and refresh token///////

        const createUser = await User.findById(user._id).select(
            "-password -refreshToken" 
        )
        if (!createUser) {
          throw new ApiError(500,"something went wrong while registering the user ");
            
        } 
        return res.status(201).json(
            new ApiResponse(200, createUser, "User register is successfully")
            
        )

       
})

const loginUser = asyncHandler(async(req, res)=>{
   // req body -> data
   //username or email
   //find the user
   //password check
   //give the access or refresh token
   //send cookie

   const{username, password, email} = req.body
//    console.log(email);
   if (!(username || email)) {
        throw new ApiError(400,"username or email is required");
   }

   const user = await User.findOne({
    $or:[{username}, {email}]
   })
   if (!user) {
        throw new ApiError(404,"user does not exist");
        
   }

   const isPasswordvalid = await user.isPasswordCorrect(password)

   if (!isPasswordvalid) {
    throw new ApiError(405,"password is invalid");
    
   }

   const { accessToken, refreshToken} = await generateAccessTokenAndRefreshToken(user._id);
   
   const loggedInUser = await User.findById(user._id).select("-password -refreshToken")

   const options={
    httpOnly: true,
    secure:true
   }

   return res
   .status(200)
   .cookie("accessToken",accessToken,options)
   .cookie("refreshToken", refreshToken,options)
   .json(
        new ApiResponse(200,
        {
                user:loggedInUser, refreshToken, accessToken
        },
        "User logged In Successfully"
    )
   )
})

 const logoutUser = asyncHandler(async (req, res )=>{
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $set:{
                refreshToken: undefined 
            },
       },
        {
                new:true
        }
    )
    const options={
    httpOnly: true,
    secure:true
   }
   return res
   .status(200)
   .clearCookie("accessToken", options)
   .clearCookie("refreshToken",options)
   .json(new ApiResponse(200,{},"User logout"))

   })

const refreshAccessToken = asyncHandler(async (req , res)=>{
const incomingRefreshToken = req.cookies.refreshToken || req.body.refreshToken

    if (incomingRefreshToken) {
        throw new ApiError(401,"unauthorized request");
        }
       try {
         const decodedToken = jwt.verify(
             incomingRefreshToken,
             process.env.REFRESH_TOKEN_SECRET
         )
 
         const user = await User.findById(decodedToken?._id)
         if (user) {
             throw new ApiError(405,"Invaild refresh token");
             
         }
         if (!incomingRefreshToken !== user?.refreshToken) {
             throw new ApiError(405,"Refresh token is expired or used");
             
         }
         const {accessToken, newRefreshToken} = await generateAccessTokenAndRefreshToken(user._id)
 
         const options = {
             httpOnly: true,
             secure: true
         }
         return res
         .status(200)
         .cookie("accessToken",accessToken, options)
         .cookie("refreshToken",newRefreshToken, options)
         .json(
             new ApiResponse(
                 200,
                 {accessToken, refreshToken: newRefreshToken},
                 "Access token is refreshed"
             )
         )
       } catch (error) {
        throw new ApiError(401, error?.message || "Invaild Refresh Token");
        
       }
})

const changeCurrentPassword = asyncHandler(async(req, res)=>{

    const {oldpassword, newpassword, comfirmpassword} = req.body

    if (!(newpassword === comfirmpassword)) {
        throw new ApiError(401,"password are not same");
        
    }

    const user = await User.findById(req.user?._id)
    const isPasswordCorrect = await user.isPasswordCorrect(oldpassword)
    
    if (!isPasswordCorrect) {
        throw new ApiError(400,"this password is invaild");
        
    }
    user.password = newpassword
    await user.save({validateBeforeSave:false})

    return res
    .status(200)
    .json(new ApiResponse(200,{},"password change successfully"))
})

const getcurrentUser = asyncHandler(async(req, res)=>{
    return res
    .status(200)
    .json(200, req.user, "current user fatched successefully")

})

const updateAccountDetails = asyncHandler(async(req, res)=>{

    const {FullName, email} = req.body

    if (!FullName || !email) {
        throw new ApiError(402,"Pls enter the info");
        
    }
const user = await User.findByIdAndUpdate(req.User?._id,
    {
        $set:{
            FullName:FullName,
            email:email 
        }

    },
    {new:true}
).select("-password")
    return res
    .status(200)
    .json(new ApiResponse(200,user,"Account Details updated successfully"))    
})

const updateUserAvatar = asyncHandler(async(req, res)=>{
    const avatarLocanPath = req.file?.path
    if (!avatarLocanPath) {
        throw new ApiError(401,"avatar file is missing");
    }
    const avatar = await uploadOnCloudinary(avatarLocanPath)
    if (!avatar.url) {
        throw new ApiError(400,"Url is missing");
    }

  const user = await  User.findByIdAndUpdate(req.user?._id,
    
        {
            $set:{
                    avatar:avatar.url
                }
        },   
        {new:true} 
    ).select("-password")

    return res
    .status(200)
    .json(
        new ApiResponse(200,user,"avatar is updated successfully")
    )
})

const updateUsercoverImage = asyncHandler(async(req, res)=>{
    const coverImageLocanPath = req.file?.path
    if (!coverImageLocanPath) {
        throw new ApiError(401,"coverImage file is missing");
    }
    const cover = await uploadOnCloudinary(coverImageLocanPath)
    if (!cover.url) {
        throw new ApiError(400,"Url is missing");
    }

    const user = await User.findByIdAndUpdate(req.user?._id,
        {
            $set:{
                    coverImage: coverImage.url
                }
        },   
        {new:true} 
    ).select("-password")
    return res.status(200)
    .json(
        new ApiResponse(200,user,"cover Image is updated successfully")
    )

    



})

const getUserChannelProfile = asyncHandler(async(req, res)=>{ 

    const {username} = req.param
    if (!username?.trim()) {
        throw new ApiError(400,"username is missing");
        
    }
    const channel = await User.aggregate([
        {
            $match:{
                username: username?.toLowerCase()
            }
        },
        {

            $lookup:{
                from:"subscriptions",
                localField: "_id",
                foreignField:"channel",
                as:"subscriptions"
                 
            }
        },
        {
            $lookup:{
                 from:"subscriptions",
                localField: "_id",
                foreignField:"subscriber",
                as:"subscriptionsTo"
            }
        },
        {
            $addFields:{
                subscribersCount:{
                    $size: "$subscribers"
                },
                channelsSubscribedToCount:{
                    $size: "$subscribersTo"
                },
                issubscribed:{
                    $cond:{
                        if:{$in: [req.user?._id,"$subscribers.subscriber"]},
                        then:true,
                        else:false
                    }
                }
            }
        },
        {
        $project:{
            FullName: 1,
            username: 1,
            subscribersCount:1,
            channelsSubscribedToCount:1,
            issubscribed: 1,
            avatar:1,
            coverImage:1,
            email:1



        }}
    ])
    if (!channel?.length) {
        throw new ApiError(404,"channel does not exists");
        
    }
    return res
    .status(200)
    .json(
        new ApiResponse(200,channel[0],"User channel fetched successfully")
    )
    
})

const getWatchHistory = asyncHandler(async(req, res)=>{
         const user = await User.aggregate([
            {
                $match:{
                    _id: new mongoose.Types.ObjectId(req.user._id)
                }
            },
            {
                $lookup:{
                           from:"videos",
                           localField: "watchHistory",
                           foreignField: "_id",
                           as:"watchHistory",
                
                // subpipelines
                           pipeline:   [{            
                            $lookup:{
                                from:"users",
                                localField:"owner",
                                foreignField:"_id",
                                as:"owner",
                             
                                // subpipelines
                                pipeline:[{
                                    $project:{
                                        FullName:1,
                                        username:1,
                                        avatar:1
                                    }
                                }]
                            }
                    },
                    {
                        $addFields:{
                            owner:{
                                $first:"$owner"
                            }
                        }
                    }
                ]
                }
            }
         ])

         return res
         .status(200)
         .json( new ApiResponse
            (200,user[0].getWatchHistory,
                "watch history fetched successfully"
            ) )
})

export {registerUser,
    loginUser,
     logoutUser,
      refreshAccessToken,
       changeCurrentPassword,
        getcurrentUser,
         updateAccountDetails,
         updateUserAvatar,
         updateUsercoverImage,
         getUserChannelProfile,
         getWatchHistory
} 