import {spawnSync} from "node:child_process";
const files=[
 "backend/home.js","backend/mongoose.js","backend/User.js","backend/joinNow.js",
 "backend/Course.js","backend/Enrollment.js","backend/Payment.js","backend/ContactEnquiry.js",
 "backend/Faculty.js","backend/Result.js","backend/verifyToken.js","backend/auth.js",
 "backend/profile.js","backend/courses.js","backend/razorpay.js","backend/ai.js",
 "backend/sendEmail.js","backend/seedCourses.js"
];
let failed=false;
for(const file of files){
 const result=spawnSync(process.execPath,["--check",file],{stdio:"inherit"});
 if(result.status!==0)failed=true;
}
if(failed)process.exit(1);
console.log("All backend JavaScript files passed syntax checks.");