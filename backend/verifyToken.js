import jwt from "jsonwebtoken";
export default function verifyToken(req,res,next){
 try{
  const header=req.headers.authorization||"";
  if(!header.startsWith("Bearer "))return res.status(401).json({success:false,message:"Please login first."});
  if(!process.env.JWT_SECRET)return res.status(401).json({success:false,message:"Authentication is not configured."});
  const decoded=jwt.verify(header.slice(7).trim(),process.env.JWT_SECRET);
  if(!decoded.id)return res.status(401).json({success:false,message:"Invalid login session."});
  req.userId=decoded.id;next();
 }catch{return res.status(401).json({success:false,message:"Your login session is invalid or has expired. Please login again."});}
}