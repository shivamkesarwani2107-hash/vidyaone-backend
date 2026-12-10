import {Router} from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "./User.js";
import JoinNow from "./joinNow.js";
import verifyToken from "./verifyToken.js";
const router=Router();
const emailRE=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRE=/^[6-9]\d{9}$/;
const safeUser=u=>({_id:u._id,name:u.name,email:u.email,phone:u.phone});

router.post("/signup",async(req,res)=>{
 try{
  const name=String(req.body.name||"").trim(),email=String(req.body.email||"").trim().toLowerCase();
  const phone=String(req.body.phone||"").trim(),password=String(req.body.password||"");
  if(name.length<2||name.length>100||!emailRE.test(email)||!phoneRE.test(phone)||password.length<8)
   return res.status(400).json({success:false,message:"Enter a valid name, email, 10-digit mobile number and password of at least 8 characters."});
  if(await User.findOne({email}))return res.status(409).json({success:false,message:"Email already registered. Please login."});
  const user=await User.create({name,email,phone,password:await bcrypt.hash(password,12)});
  return res.status(201).json({success:true,message:"Account created successfully. Please login.",user:safeUser(user)});
 }catch(e){if(e.code===11000)return res.status(409).json({success:false,message:"Email already registered. Please login."});console.error("Signup:",e.message);return res.status(500).json({success:false,message:"Signup failed. Please try again."});}
});

router.post("/login",async(req,res)=>{
 try{
  const email=String(req.body.email||"").trim().toLowerCase(),password=String(req.body.password||"");
  if(!email||!password)return res.status(400).json({success:false,message:"Email and password are required."});
  if(!process.env.JWT_SECRET)return res.status(500).json({success:false,message:"Authentication is not configured."});
  const user=await User.findOne({email}).select("+password");
  if(!user||!(await bcrypt.compare(password,user.password)))return res.status(401).json({success:false,message:"Invalid email or password."});
  user.lastLoginAt=new Date();await user.save();
  const token=jwt.sign({id:user._id},process.env.JWT_SECRET,{expiresIn:"7d"});
  return res.json({success:true,message:"Login successful.",token,user:safeUser(user)});
 }catch(e){console.error("Login:",e.message);return res.status(500).json({success:false,message:"Login failed. Please try again."});}
});

router.post("/join-course",verifyToken,async(req,res)=>{
 try{
  const courseName=String(req.body.courseName||"").trim();
  if(!courseName)return res.status(400).json({success:false,message:"Please select a course."});
  const user=await User.findById(req.userId);
  if(!user)return res.status(404).json({success:false,message:"User not found."});
  if(await JoinNow.findOne({user:user._id,courseName}))return res.status(409).json({success:false,message:"You have already joined this course."});
  const registration=await JoinNow.create({user:user._id,studentName:user.name,email:user.email,phone:user.phone,courseName});
  return res.status(201).json({success:true,message:"Course request submitted.",registration});
 }catch(e){console.error("Join course:",e.message);return res.status(500).json({success:false,message:"Course request could not be submitted."});}
});
export default router;