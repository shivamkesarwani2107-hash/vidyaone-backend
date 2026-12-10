import {Router} from "express";
import crypto from "node:crypto";
import Course from "./Course.js";
import Enrollment from "./Enrollment.js";
import Payment from "./Payment.js";
import User from "./User.js";
import verifyToken from "./verifyToken.js";

const router=Router();
function credentialsOrRespond(res){
 const keyId=process.env.RAZORPAY_KEY_ID,keySecret=process.env.RAZORPAY_KEY_SECRET;
 if(!keyId||!keySecret){res.status(503).json({success:false,message:"Online payments are not configured yet. Please contact VidyaOne."});return null;}
 return {keyId,keySecret};
}
async function razorpayRequest(path,method,credentials,body){
 const auth=Buffer.from(credentials.keyId+":"+credentials.keySecret).toString("base64");
 const response=await fetch("https://api.razorpay.com/v1"+path,{
  method,headers:{Authorization:"Basic "+auth,"Content-Type":"application/json"},
  ...(body?{body:JSON.stringify(body)}:{})
 });
 const data=await response.json().catch(()=>({}));
 if(!response.ok){const error=new Error(data.error?.description||"Razorpay request failed.");error.status=response.status;throw error;}
 return data;
}
function owner(enrollment,userId){return enrollment&&String(enrollment.user)===String(userId);}
function safeEqualHex(a,b){
 const x=Buffer.from(String(a||""),"hex"),y=Buffer.from(String(b||""),"hex");
 return x.length>0&&x.length===y.length&&crypto.timingSafeEqual(x,y);
}

router.post("/enrollment/create-order",verifyToken,async(req,res)=>{
 try{
  const courseSlug=String(req.body.courseSlug||"").trim().toLowerCase();
  const studentName=String(req.body.studentName||"").trim();
  const email=String(req.body.email||"").trim().toLowerCase();
  const phone=String(req.body.phone||"").trim();
  if(!courseSlug||studentName.length<2||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!phone)
   return res.status(400).json({success:false,message:"Please enter valid enrollment details."});
  const [user,course]=await Promise.all([User.findById(req.userId),Course.findOne({slug:courseSlug,isPublished:{$ne:false}})]);
  if(!user)return res.status(404).json({success:false,message:"Student account not found."});
  if(!course)return res.status(404).json({success:false,message:"Course not found or not available."});
  const amount=Math.round(Number(course.price)*100);
  if(!Number.isSafeInteger(amount)||amount<=0)return res.status(400).json({success:false,message:"The course fee has not been configured. Please contact VidyaOne."});
  const creds=credentialsOrRespond(res);if(!creds)return;
  const order=await razorpayRequest("/orders","POST",creds,{
   amount,currency:"INR",receipt:"v1_"+Date.now()+"_"+String(user._id).slice(-6),
   notes:{userId:String(user._id),courseId:String(course._id),courseSlug:course.slug}
  });
  const enrollment=await Enrollment.create({
   user:user._id,course:course._id,courseName:course.title,studentName,email,phone,
   amount,currency:"INR",razorpayOrderId:order.id,paymentStatus:"Pending",status:"Pending"
  });
  await Payment.create({enrollment:enrollment._id,user:user._id,razorpayOrderId:order.id,amount,currency:"INR",status:"Created"});
  return res.status(201).json({
   success:true,order:{id:order.id,amount:order.amount,currency:order.currency},
   enrollmentId:enrollment._id,razorpayKey:creds.keyId,
   course:{_id:course._id,title:course.title,slug:course.slug,price:course.price}
  });
 }catch(e){
  console.error("Create Razorpay order:",e.message);
  return res.status(e.status?502:500).json({success:false,message:e.status?"Could not create a payment order with Razorpay. Please try again.":"Unable to start enrollment. Please try again."});
 }
});

router.get("/enrollment/my-enrollments",verifyToken,async(req,res)=>{
 try{
  const enrollments=await Enrollment.find({user:req.userId}).populate("course","title slug description duration mode").sort({createdAt:-1}).lean();
  return res.json({success:true,enrollments});
 }catch(e){console.error("My enrollments:",e.message);return res.status(500).json({success:false,message:"Could not load your enrollments."});}
});

router.get("/enrollment/:enrollmentId/content",verifyToken,async(req,res)=>{
 try{
  const enrollment=await Enrollment.findById(req.params.enrollmentId).populate("course");
  if(!owner(enrollment,req.userId))return res.status(enrollment?403:404).json({success:false,message:enrollment?"You do not have access to this enrollment.":"Enrollment not found."});
  if(enrollment.status!=="Active"||enrollment.paymentStatus!=="Paid")return res.status(403).json({success:false,message:"Course content is available after successful payment verification."});
  return res.json({
   success:true,
   course:{_id:enrollment.course._id,title:enrollment.course.title,slug:enrollment.course.slug,description:enrollment.course.description},
   materials:enrollment.course.materials||[]
  });
 }catch(e){console.error("Course materials:",e.message);return res.status(500).json({success:false,message:"Could not load course materials."});}
});

router.get("/enrollment/:enrollmentId",verifyToken,async(req,res)=>{
 try{
  const enrollment=await Enrollment.findById(req.params.enrollmentId).populate("course","title slug description duration mode").lean();
  if(!owner(enrollment,req.userId))return res.status(enrollment?403:404).json({success:false,message:enrollment?"You do not have access to this enrollment.":"Enrollment not found."});
  return res.json({success:true,enrollment});
 }catch(e){console.error("Enrollment details:",e.message);return res.status(500).json({success:false,message:"Could not load enrollment details."});}
});

router.post("/payment/verify",verifyToken,async(req,res)=>{
 try{
  const enrollmentId=String(req.body.enrollmentId||""),orderId=String(req.body.razorpay_order_id||"");
  const paymentId=String(req.body.razorpay_payment_id||""),signature=String(req.body.razorpay_signature||"");
  if(!enrollmentId||!orderId||!paymentId||!signature)return res.status(400).json({success:false,message:"Payment verification details are incomplete."});
  const creds=credentialsOrRespond(res);if(!creds)return;
  const enrollment=await Enrollment.findById(enrollmentId);
  if(!owner(enrollment,req.userId))return res.status(enrollment?403:404).json({success:false,message:enrollment?"You do not have access to this enrollment.":"Enrollment not found."});
  if(enrollment.razorpayOrderId!==orderId)return res.status(400).json({success:false,message:"Payment order does not match this enrollment."});
  if(enrollment.paymentStatus==="Paid")return res.json({success:true,message:"Payment is already verified.",enrollmentId:enrollment._id});
  const expected=crypto.createHmac("sha256",creds.keySecret).update(orderId+"|"+paymentId).digest("hex");
  if(!safeEqualHex(signature,expected))return res.status(400).json({success:false,message:"Payment signature is invalid."});
  const gatewayPayment=await razorpayRequest("/payments/"+encodeURIComponent(paymentId),"GET",creds);
  if(gatewayPayment.order_id!==orderId||gatewayPayment.status!=="captured")
   return res.status(409).json({success:false,message:"Payment has not been captured yet. Please contact support before retrying."});
  if(Number(gatewayPayment.amount)!==Number(enrollment.amount)||String(gatewayPayment.currency||"").toUpperCase()!==String(enrollment.currency||"INR").toUpperCase())
   return res.status(409).json({success:false,message:"Captured payment amount or currency does not match this enrollment."});
  enrollment.paymentStatus="Paid";enrollment.status="Active";enrollment.razorpayPaymentId=paymentId;enrollment.paidAt=new Date();
  await enrollment.save();
  await Payment.findOneAndUpdate({razorpayOrderId:orderId},{$set:{razorpayPaymentId:paymentId,status:"Paid",paidAt:new Date(),reason:""}});
  return res.json({success:true,message:"Payment verified and enrollment activated.",enrollmentId:enrollment._id});
 }catch(e){
  console.error("Payment verification:",e.message);
  return res.status(e.status?502:500).json({success:false,message:e.status?"Unable to verify payment with Razorpay. Please contact support.":"Payment verification failed."});
 }
});

router.post("/payment/failure",verifyToken,async(req,res)=>{
 try{
  const enrollmentId=String(req.body.enrollmentId||""),orderId=String(req.body.razorpay_order_id||"");
  const failureType=String(req.body.failureType||"Failed").toLowerCase()==="cancelled"?"Cancelled":"Failed";
  const reason=String(req.body.reason||"").slice(0,1000);
  const enrollment=await Enrollment.findById(enrollmentId);
  if(!owner(enrollment,req.userId))return res.status(enrollment?403:404).json({success:false,message:enrollment?"You do not have access to this enrollment.":"Enrollment not found."});
  if(enrollment.razorpayOrderId!==orderId)return res.status(400).json({success:false,message:"Payment order does not match this enrollment."});
  if(enrollment.paymentStatus!=="Paid"){
   enrollment.paymentStatus=failureType;await enrollment.save();
   await Payment.findOneAndUpdate({razorpayOrderId:orderId},{$set:{status:failureType,failureType,reason}});
  }
  return res.json({success:true,message:"Payment attempt recorded."});
 }catch(e){console.error("Payment failure record:",e.message);return res.status(500).json({success:false,message:"Could not record payment attempt."});}
});
export default router;