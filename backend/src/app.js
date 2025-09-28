import express from "express"
import cors from "cors"
import cookieparser from 'cookie-parser'

const app = express()
app.use(cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true
}))
app.use(express.json({limit:"16kb"}))
app.use(express.urlencoded({extended:true, limit:"16kb"}))
app.use(express.static("public"))
app.use(cookieparser())

// router import
import userRouter from "./routes/user.router.js";

// router declaration
app.use("/api/v1/user", userRouter)


app.listen(3000, () => {
    console.log('Server is running on http://localhost:3000');
   
});

export { app }
