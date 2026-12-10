import {Router} from "express";
import Enrollment from "./Enrollment.js";
import verifyToken from "./verifyToken.js";
const router=Router();

router.post("/ai/ask",verifyToken,async(req,res)=>{
 try{
  const enrollmentId=String(req.body.enrollmentId||""),question=String(req.body.question||"").trim();
  if(!enrollmentId||!question)return res.status(400).json({success:false,message:"Enrollment ID and question are required."});
  if(question.length>2000)return res.status(400).json({success:false,message:"Please keep your question under 2,000 characters."});
  if(!process.env.OPENAI_API_KEY)return res.status(503).json({success:false,message:"VidyaOne AI is not configured yet. Please contact the institute."});
  const enrollment=await Enrollment.findById(enrollmentId).populate("course");
  if(!enrollment||String(enrollment.user)!==String(req.userId))return res.status(404).json({success:false,message:"Enrollment not found."});
  if(enrollment.status!=="Active"||enrollment.paymentStatus!=="Paid")return res.status(403).json({success:false,message:"AI assistance is available after your course is activated."});
  const c=enrollment.course;
  const context={title:c?.title||enrollment.courseName,description:c?.description||"",subjects:c?.subjects||[],highlights:c?.highlights||[],materials:(c?.materials||[]).map(m=>({title:m.title,description:m.description}))};
  const input=[
   "You are VidyaOne's course learning assistant.",
   "Answer clearly and accurately at the student's learning level.",
   "Use the course context when relevant. Do not claim that a topic is in the syllabus unless the context supports it.",
   "If the question is outside the course context, say so and provide only general educational guidance.",
   "Course context: "+JSON.stringify(context).slice(0,12000),
   "Student question: "+question
  ].join("\n\n");
  const response=await fetch("https://api.openai.com/v1/responses",{method:"POST",headers:{Authorization:"Bearer "+process.env.OPENAI_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({model:process.env.OPENAI_MODEL||"gpt-4o-mini",input,max_output_tokens:900})});
  const data=await response.json().catch(()=>({}));
  if(!response.ok){console.error("OpenAI request failed:",data.error?.message||response.status);return res.status(502).json({success:false,message:"AI assistant could not answer right now. Please try again."});}
  const answer=data.output_text||(data.output||[]).flatMap(item=>item.content||[]).filter(item=>item.type==="output_text").map(item=>item.text).join("\n");
  if(!answer)return res.status(502).json({success:false,message:"AI assistant returned an empty response. Please try again."});
  return res.json({success:true,answer});
 }catch(e){console.error("AI ask:",e.message);return res.status(500).json({success:false,message:"AI assistant is temporarily unavailable."});}
});
export default router;