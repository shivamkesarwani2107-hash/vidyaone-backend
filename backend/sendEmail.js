// Optional notifications through Resend. The API remains usable without email configuration.
export async function sendEmail({to,subject,text,replyTo}){
 const key=process.env.RESEND_API_KEY,from=process.env.EMAIL_FROM;
 if(!key||!from||!to)return {sent:false,skipped:true};
 const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({from,to:Array.isArray(to)?to:[to],subject,text,...(replyTo?{reply_to:replyTo}:{})})});
 const data=await response.json().catch(()=>({}));
 if(!response.ok)throw new Error(data.message||"Email provider rejected the request.");
 return {sent:true,id:data.id||null};
}