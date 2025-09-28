import {v2 as cloudinary} from "cloudinary"
import fs from "fs"


  cloudinary.config({ 
        cloud_name:process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY, 
        api_secret: process.env.CLOUDINARY_API_SECRET
    });

//            cloudinary.api.ping((error, result) => {
//   if (error) console.error("Cloudinary config error:", error);
//   else console.log("Cloudinary config success:", result);
// });


            const uploadOnCloudinary =  async (localFilePath) => {
                try {
                    if (!localFilePath) return null
                    
                    const response = await cloudinary.uploader.upload(localFilePath,{
                        resource_type:"auto"
                    })
                        //successfully upload
                        console.log("this filr is uploaded to clouadinary",
                            response.url

                        );
                        
                        if (fs.existsSync(localFilePath)) {
                         fs.unlinkSync(localFilePath);
                          }
                        return response ;

                } catch (error) {
                    console.error("Upload file:",error);
                    if (localFilePath && fs.existsSync(localFilePath)) {
                        fs.unlinkSync(localFilePath)
                    }
                      
                    return null;
                }
            }            

export {uploadOnCloudinary}