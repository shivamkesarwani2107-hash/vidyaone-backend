import {Router} from "express";
import Course from "./Course.js";
import Faculty from "./Faculty.js";
import Result from "./Result.js";
import ContactEnquiry from "./ContactEnquiry.js";
import {sendEmail} from "./sendEmail.js";

const router=Router();
const visible={isPublished:{$ne:false}};
const emailRE=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const escapeRegex=value=>value.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");

const homePage={
 eyebrow:"VIDYAONE LEARNING",
 title:"Prepare with purpose. Learn with clarity.",
 description:"Explore exam-focused courses and plan your learning journey with organised study resources and focused learning support.",
 primaryActionLabel:"Explore courses",secondaryActionLabel:"Discover VidyaOne",
 benefitsTitle:"More than lessons. A better way to prepare.",
 benefitsDescription:"Good preparation is built on clarity, consistency and the right support.",
 benefits:[
  {icon:"📚",title:"Structured learning",description:"Follow organised subjects and learning resources for your preparation."},
  {icon:"🎯",title:"Goal-focused courses",description:"Explore programmes designed around different learning and examination goals."},
  {icon:"🤖",title:"Learning assistance",description:"Use course resources and the AI assistant to clarify concepts as you study."}
 ],
 closingTitle:"One focused decision can change your direction.",
 closingDescription:"Explore the available learning paths and take the first step towards your goal."
};
const aboutPage={
 eyebrow:"ABOUT VIDYAONE",title:"Learning built around your goals.",
 description:"VidyaOne brings courses, study resources and learning support together in one place.",
 missionTitle:"Our mission",
 missionParagraphs:["Our aim is to make learning resources easier to discover and use.","We focus on clear course information, organised study material and a supportive learning experience."],
 valuesTitle:"What guides us",
 values:[
  {icon:"◈",title:"Clarity",description:"Clear course details and learning resources help students plan their preparation."},
  {icon:"◎",title:"Consistency",description:"Progress comes from regular practice and steady effort."},
  {icon:"✦",title:"Support",description:"Useful guidance and accessible resources help students keep moving forward."}
 ],
 stepsTitle:"A simple learning journey",
 steps:[
  {number:"01",icon:"🔎",title:"Choose your course",description:"Explore the programmes and find the one that matches your goal."},
  {number:"02",icon:"📖",title:"Learn and practise",description:"Use the course materials and keep your preparation organised."},
  {number:"03",icon:"🚀",title:"Track your progress",description:"Return to your dashboard and continue learning."}
 ]
};

router.get("/site/home",async(_req,res)=>{
 try{
  let featuredCourses=await Course.find({...visible,featured:true}).select("title slug category tagline description price").sort({updatedAt:-1}).limit(6).lean();
  if(!featuredCourses.length)featuredCourses=await Course.find(visible).select("title slug category tagline description price").sort({updatedAt:-1}).limit(6).lean();
  return res.json({success:true,page:homePage,featuredCourses});
 }catch(e){console.error("Home page:",e.message);return res.status(500).json({success:false,message:"Could not load the homepage."});}
});
router.get("/site/about",(_req,res)=>res.json({success:true,page:aboutPage}));
router.get("/site/settings",(_req,res)=>res.json({success:true,settings:{
 contactEmail:process.env.CONTACT_EMAIL||"",contactPhone:process.env.CONTACT_PHONE||"",
 address:process.env.CONTACT_ADDRESS||"",whatsapp:process.env.CONTACT_WHATSAPP||""
}}));

router.get("/courses",async(req,res)=>{
 try{
  const page=Math.max(1,Number.parseInt(req.query.page,10)||1);
  const limit=Math.min(100,Math.max(1,Number.parseInt(req.query.limit,10)||50));
  const query={...visible},search=String(req.query.search||"").trim();
  if(search){const rx=new RegExp(escapeRegex(search),"i");query.$or=[{title:rx},{category:rx},{tagline:rx},{description:rx}];}
  const [courses,totalCourses]=await Promise.all([
   Course.find(query).select("-materials").sort({featured:-1,updatedAt:-1}).skip((page-1)*limit).limit(limit).lean(),
   Course.countDocuments(query)
  ]);
  return res.json({success:true,courses,pagination:{page,limit,totalCourses,totalPages:Math.ceil(totalCourses/limit)}});
 }catch(e){console.error("Course list:",e.message);return res.status(500).json({success:false,message:"Could not load courses."});}
});
router.get("/courses/:slug",async(req,res)=>{
 try{
  const course=await Course.findOne({slug:String(req.params.slug).toLowerCase(),...visible}).select("-materials").lean();
  if(!course)return res.status(404).json({success:false,message:"Course not found."});
  return res.json({success:true,course});
 }catch(e){console.error("Course details:",e.message);return res.status(500).json({success:false,message:"Could not load course details."});}
});
router.get("/faculty",async(_req,res)=>{
 try{return res.json({success:true,faculty:await Faculty.find(visible).sort({createdAt:-1}).lean()});}
 catch(e){console.error("Faculty:",e.message);return res.status(500).json({success:false,message:"Could not load faculty profiles."});}
});
router.get("/results",async(_req,res)=>{
 try{return res.json({success:true,results:await Result.find({isPublished:true,publicationConsent:true}).sort({resultYear:-1,createdAt:-1}).lean()});}
 catch(e){console.error("Results:",e.message);return res.status(500).json({success:false,message:"Could not load student results."});}
});
router.post("/contact",async(req,res)=>{
 try{
  const name=String(req.body.name||"").trim(),email=String(req.body.email||"").trim().toLowerCase();
  const phone=String(req.body.phone||"").trim(),enquiryType=String(req.body.enquiryType||"General enquiry").trim();
  const message=String(req.body.message||"").trim();
  if(name.length<2||name.length>100||!emailRE.test(email)||message.length<5||message.length>3000)
   return res.status(400).json({success:false,message:"Please enter your name, a valid email and a message between 5 and 3,000 characters."});
  const enquiry=await ContactEnquiry.create({name,email,phone,enquiryType,message});
  if(process.env.CONTACT_EMAIL){
   try{await sendEmail({to:process.env.CONTACT_EMAIL,subject:"New VidyaOne enquiry: "+enquiryType,text:"Name: "+name+"\nEmail: "+email+"\nPhone: "+(phone||"Not provided")+"\nType: "+enquiryType+"\n\n"+message,replyTo:email});}
   catch(e){console.warn("Enquiry notification not sent:",e.message);}
  }
  return res.status(201).json({success:true,message:"Your enquiry has been submitted successfully.",enquiryId:enquiry._id});
 }catch(e){console.error("Contact submission:",e.message);return res.status(500).json({success:false,message:"Unable to submit your enquiry."});}
});
export default router;