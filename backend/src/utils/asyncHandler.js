const asyncHandler = (reqeestHandler) => {
    return (req, res, next)=>{
        Promise.resolve(reqeestHandler(req, res, next)).catch((error)=> next(error))
        
    }
} 


export {asyncHandler}



// const asyncHandlers = (fn) => async(req, res, next) => {
//     try {
//         await fn(req, res, next)
//     } catch (error) {
//         res.status(error.code || 400).json({
//             success: false,
//             message: error.message
//         })
//     }
// }
