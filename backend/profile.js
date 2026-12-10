import {Router} from "express";
import User from "./User.js";
import verifyToken from "./verifyToken.js";
const router=Router(),phoneRE=/^[6-9]\d{9}$/;
router.get("/profile",verifyToken,async(req,res)=>{
 try{const user=await User.findById(req.userId).select("-password");if(!user)return res.status(404).json({success:false,message:"User not found."});return res.json({success:true,user});}
 catch(e){console.error("Profile fetch:",e.message);return res.status(500).json({success:false,message:"Could not fetch profile."});}
});
router.put("/profile",verifyToken,async(req,res)=>{
 try{
  const name=String(req.body.name||"").trim(),phone=String(req.body.phone||"").trim();
  if(name.length<2||name.length>100||!phoneRE.test(phone))return res.status(400).json({success:false,message:"Enter a valid name and 10-digit Indian mobile number."});
  const user=await User.findByIdAndUpdate(req.userId,{$set:{name,phone}},{new:true,runValidators:true}).select("-password");
  if(!user)return res.status(404).json({success:false,message:"User not found."});
  return res.json({success:true,message:"Profile updated successfully.",user});
 }catch(e){console.error("Profile update:",e.message);return res.status(500).json({success:false,message:"Could not update profile."});}
});
export default router;