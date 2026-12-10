import path from "node:path";
import {fileURLToPath} from "node:url";
import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import connectDB from "./mongoose.js";
import authRouter from "./auth.js";
import profileRouter from "./profile.js";
import coursesRouter from "./courses.js";
import paymentRouter from "./razorpay.js";
import aiRouter from "./ai.js";

const __dirname=path.dirname(fileURLToPath(import.meta.url));
dotenv.config({path:path.resolve(__dirname,"../.env")});

const app=express(),apiRouter=express.Router();
const allowedOrigins=(process.env.CLIENT_ORIGIN||"http://localhost:3000,http://127.0.0.1:3000").split(",").map(x=>x.trim()).filter(Boolean);

app.use(cors({
 origin(origin,callback){
  if(!origin||allowedOrigins.includes("*")||allowedOrigins.includes(origin))return callback(null,true);
  return callback(new Error("This origin is not allowed by the VidyaOne API CORS policy."));
 },
 methods:["GET","POST","PUT","PATCH","DELETE","OPTIONS"],
 allowedHeaders:["Content-Type","Authorization"]
}));
app.use(express.json({limit:"1mb"}));
app.use(express.urlencoded({extended:true,limit:"1mb"}));

apiRouter.get("/health",(_req,res)=>res.json({success:true,message:"VidyaOne API is healthy."}));
apiRouter.use(authRouter);
apiRouter.use(profileRouter);
apiRouter.use(coursesRouter);
apiRouter.use(paymentRouter);
apiRouter.use(aiRouter);

// Frontend uses /api; root aliases keep earlier local clients compatible.
app.use("/api",apiRouter);
app.use("/",apiRouter);
app.get("/",(_req,res)=>res.json({success:true,message:"VidyaOne API is running. Use /api/health for status."}));
app.use((req,res)=>res.status(404).json({success:false,message:"API endpoint not found.",path:req.originalUrl}));
app.use((error,_req,res,_next)=>{
 console.error("Unhandled API error:",error.message);
 const status=error.status||500;
 res.status(status).json({success:false,message:status===500?"Internal server error.":error.message});
});

const PORT=Number(process.env.PORT)||5000;
async function startServer(){
 try{
  if(!process.env.JWT_SECRET)throw new Error("JWT_SECRET is missing from the root .env file.");
  await connectDB();
  app.listen(PORT,()=>{console.log("VidyaOne API running on port "+PORT);console.log("Health check: http://localhost:"+PORT+"/api/health");});
 }catch(e){console.error("Server startup failed:",e.message);process.exit(1);}
}
startServer();
export default app;