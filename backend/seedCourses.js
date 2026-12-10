import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "./mongoose.js";
import Course from "./Course.js";

const __dirname=path.dirname(fileURLToPath(import.meta.url));
dotenv.config({path:path.resolve(__dirname,"../.env")});

// Initial fees (INR) used only when a course has no positive fee in MongoDB.
const initialCoursePrices = {
 banking:5000,
 upsc:9999,
 uppsc:6999,
 ssc:4999,
 other:2999
};

const courses=[
 {
  slug:"banking",title:"Banking Exams Preparation",category:"Banking",
  tagline:"Prepare for your dream banking career.",
  description:"A structured preparation programme for banking examinations including IBPS PO, IBPS Clerk, SBI PO and SBI Clerk.",
  duration:"12 Months",level:"Beginner to Advanced",mode:"Online",
  highlights:["Complete syllabus coverage","Quantitative Aptitude practice","Reasoning Ability classes","English Language preparation","General and Banking Awareness","Mock tests and performance analysis"],
  subjects:[
   {name:"Quantitative Aptitude",topics:["Number System","Simplification","Percentage","Ratio and Proportion","Profit and Loss","Simple and Compound Interest","Time and Work","Time, Speed and Distance","Data Interpretation","Quadratic Equations"]},
   {name:"Reasoning Ability",topics:["Puzzles","Seating Arrangement","Syllogism","Inequality","Coding and Decoding","Blood Relations","Direction Sense","Alphanumeric Series"]},
   {name:"English Language",topics:["Reading Comprehension","Cloze Test","Error Detection","Sentence Improvement","Para Jumbles","Fill in the Blanks","Vocabulary"]},
   {name:"General and Banking Awareness",topics:["Current Affairs","Banking Awareness","Financial Awareness","Indian Economy","RBI and Monetary Policy","Government Schemes"]}
  ],
  examPattern:[
   {stage:"Preliminary Examination",description:"Objective questions covering English, Quantitative Aptitude and Reasoning Ability. Pattern varies by examination."},
   {stage:"Main Examination",description:"Advanced objective sections and other applicable components as specified in the examination notification."},
   {stage:"Interview",description:"Applicable to examinations and posts that include an interview stage."}
  ],
  eligibility:"Eligibility varies according to the individual examination notification. Candidates should check the latest official notification.",
  faqs:[
   {question:"Can beginners join this course?",answer:"Yes. The programme is designed to cover foundational concepts before moving to advanced practice."},
   {question:"Which banking exams are covered?",answer:"The preparation content is designed around major exams such as IBPS PO, IBPS Clerk, SBI PO and SBI Clerk."},
   {question:"Are mock tests included?",answer:"The course plan includes mock-test preparation and practice. Availability will depend on the final course package."}
  ],
  featured:true
 },
 {
  slug:"upsc",title:"UPSC Civil Services Preparation",category:"UPSC",
  tagline:"Build your foundation for Civil Services.",
  description:"A structured preparation programme for the UPSC Civil Services Examination, covering foundational subjects, current affairs and examination-oriented practice.",
  duration:"12 Months",level:"Beginner to Advanced",mode:"Online",
  highlights:["Complete GS foundation","Indian History and Culture","Indian Polity and Governance","Geography and Environment","Indian Economy","Current Affairs","Answer Writing Practice","Prelims Mock Tests"],
  subjects:[
   {name:"History",topics:["Ancient Indian History","Medieval Indian History","Modern Indian History","Indian National Movement","Art and Culture"]},
   {name:"Indian Polity",topics:["Constitutional Framework","Fundamental Rights","Directive Principles","Parliament","President and Governor","Judiciary","Constitutional Bodies"]},
   {name:"Geography",topics:["Physical Geography","Indian Geography","World Geography","Climate","Resources","Human Geography"]},
   {name:"Indian Economy",topics:["Basic Economic Concepts","National Income","Inflation","Banking System","Budget","Economic Development"]},
   {name:"Environment",topics:["Ecology","Biodiversity","Climate Change","Environmental Pollution","Conservation"]},
   {name:"Current Affairs",topics:["National News","International Relations","Government Schemes","Science and Technology","Economic Developments"]}
  ],
  examPattern:[
   {stage:"Preliminary Examination",description:"Objective-type General Studies Paper I and CSAT Paper II."},
   {stage:"Main Examination",description:"Written examination consisting of qualifying and merit-based papers, as prescribed by UPSC."},
   {stage:"Personality Test",description:"Interview stage for candidates qualifying the Main Examination."}
  ],
  eligibility:"Eligibility, age limits and attempts are governed by the latest official UPSC notification.",
  faqs:[
   {question:"Can a beginner prepare for UPSC?",answer:"Yes. Beginners can start with foundational subjects and gradually move towards advanced preparation."},
   {question:"Does this course cover Prelims and Mains?",answer:"The course structure is designed to cover both Prelims and Mains preparation."},
   {question:"Is answer writing practice included?",answer:"Answer writing is included in the preparation plan, subject to the selected course package."}
  ],
  featured:true
 },
 {
  slug:"uppsc",title:"UPPSC PCS Preparation",category:"State Government Exams",
  tagline:"Prepare for Uttar Pradesh Civil Services.",
  description:"A focused preparation programme for the UPPSC Provincial Civil Services examination with special attention to Uttar Pradesh General Knowledge and the complete GS syllabus.",
  duration:"12 Months",level:"Beginner to Advanced",mode:"Online",
  highlights:["UPPSC Prelims preparation","UPPSC Mains preparation","Uttar Pradesh Special GK","Indian History and Polity","Geography and Economy","Current Affairs","Answer Writing Practice","Mock Tests"],
  subjects:[
   {name:"Uttar Pradesh Special",topics:["History of Uttar Pradesh","Geography of Uttar Pradesh","Economy of Uttar Pradesh","Culture and Heritage","Government Schemes","Important Places and Personalities"]},
   {name:"History",topics:["Ancient Indian History","Medieval Indian History","Modern Indian History","Indian National Movement"]},
   {name:"Indian Polity",topics:["Indian Constitution","Fundamental Rights","Parliament","Judiciary","Local Government","Constitutional Bodies"]},
   {name:"Geography",topics:["Physical Geography","Indian Geography","World Geography","Indian Agriculture","Natural Resources"]},
   {name:"Indian Economy",topics:["Basic Economic Concepts","Planning and Development","Banking","Budget","Poverty and Unemployment"]},
   {name:"General Science and Current Affairs",topics:["Physics Basics","Chemistry Basics","Biology Basics","Science and Technology","National Current Affairs","State Current Affairs"]}
  ],
  examPattern:[
   {stage:"Preliminary Examination",description:"Objective-type General Studies papers as prescribed in the relevant UPPSC notification."},
   {stage:"Main Examination",description:"Written descriptive papers covering General Studies and other prescribed subjects."},
   {stage:"Interview",description:"Personality Test for applicable posts and recruitment cycles."}
  ],
  eligibility:"Eligibility and examination requirements depend on the specific UPPSC recruitment notification.",
  faqs:[
   {question:"Is Uttar Pradesh GK covered?",answer:"Yes. Uttar Pradesh history, geography, economy, culture and related topics are included in the course structure."},
   {question:"Does this course cover Prelims and Mains?",answer:"The preparation structure includes both stages."},
   {question:"Can students from outside Uttar Pradesh join?",answer:"Yes. Students can join regardless of their state, subject to the relevant examination eligibility rules."}
  ],
  featured:true
 },
 {
  slug:"ssc",title:"SSC Exams Preparation",category:"SSC",
  tagline:"Prepare for central government examinations.",
  description:"A structured preparation programme for SSC examinations with Quantitative Aptitude, Reasoning, English and General Awareness.",
  duration:"10 Months",level:"Beginner to Advanced",mode:"Online",
  highlights:["SSC CGL preparation","SSC CHSL preparation","SSC MTS preparation","Quantitative Aptitude","General Intelligence and Reasoning","English Comprehension","General Awareness","Practice Tests"],
  subjects:[
   {name:"Quantitative Aptitude",topics:["Number System","Percentage","Ratio and Proportion","Average","Profit and Loss","Time and Work","Time and Distance","Geometry","Mensuration","Data Interpretation"]},
   {name:"Reasoning",topics:["Analogy","Classification","Series","Coding and Decoding","Blood Relations","Direction Test","Venn Diagrams","Non-Verbal Reasoning"]},
   {name:"English",topics:["Grammar","Vocabulary","Reading Comprehension","Error Detection","Sentence Improvement","Cloze Test","Synonyms and Antonyms"]},
   {name:"General Awareness",topics:["Indian History","Geography","Indian Polity","Indian Economy","General Science","Current Affairs"]}
  ],
  examPattern:[
   {stage:"Computer Based Examination",description:"Computer-based objective examination with sections and stages depending on the SSC recruitment."},
   {stage:"Additional Examination",description:"Some examinations include additional stages such as descriptive papers, skill tests or physical tests."},
   {stage:"Document Verification",description:"Candidates who qualify the required stages undergo document verification as per the recruitment rules."}
  ],
  eligibility:"Educational qualification, age limits and other requirements vary by SSC examination and are specified in the official notification.",
  faqs:[
   {question:"Which SSC exams are covered?",answer:"The course content is designed around SSC CGL, CHSL, MTS, GD and CPO examinations."},
   {question:"Can beginners join?",answer:"Yes. The programme starts with fundamental concepts and progresses to examination-level practice."},
   {question:"Are practice tests included?",answer:"Practice tests are part of the planned preparation structure. Package-specific availability will be displayed separately."}
  ],
  featured:true
 },
 {
  slug:"other",title:"Other Government Exams",category:"Other Government Exams",
  tagline:"Explore more government career opportunities.",
  description:"Explore preparation programmes for other government recruitment examinations. Select an examination to view its preparation details.",
  duration:"As per selected course",level:"Beginner to Advanced",mode:"Online",
  highlights:["Railway Recruitment Exams","Defence Recruitment Exams","State Government Exams","General Knowledge","Reasoning Ability","Quantitative Aptitude","English Language","Practice and Mock Tests"],
  subjects:[
   {name:"General Knowledge",topics:["Indian History","Indian Geography","Indian Polity","Indian Economy","General Science","Current Affairs"]},
   {name:"Quantitative Aptitude",topics:["Number System","Percentage","Average","Ratio and Proportion","Profit and Loss","Time and Work"]},
   {name:"Reasoning",topics:["Analogy","Series","Coding and Decoding","Blood Relations","Direction Sense","Puzzles"]},
   {name:"English Language",topics:["Grammar","Vocabulary","Comprehension","Sentence Correction"]}
  ],
  examPattern:[
   {stage:"Written Examination",description:"Examination pattern and subjects vary according to the selected recruitment."},
   {stage:"Additional Selection Stages",description:"Some recruitments may include skill tests, physical tests, interviews or other stages."},
   {stage:"Document Verification",description:"Final verification is conducted according to the applicable recruitment rules."}
  ],
  eligibility:"Eligibility depends on the selected examination and its official recruitment notification.",
  faqs:[
   {question:"Which exams are included?",answer:"The category is intended for additional government recruitment examinations. Individual course availability will be shown separately."},
   {question:"Does every exam have the same syllabus?",answer:"No. Each examination has its own syllabus and selection process."}
  ],
  featured:false
 }
];

async function seedCourses(){
 try{
  await connectDB();
  for(const courseData of courses){
   // Keep an existing configured fee. For old/new courses with a zero fee,
   // save the initial fee into MongoDB so enrollment can create the correct order.
   const existing=await Course.findOne({slug:courseData.slug}).select("price");
   const existingPrice=Number(existing?.price);
   const price=Number.isFinite(existingPrice)&&existingPrice>0
    ? existingPrice
    : Number(initialCoursePrices[courseData.slug]||0);
   const saved=await Course.findOneAndUpdate(
    {slug:courseData.slug},
    {$set:{...courseData,price,isPublished:true}},
    {new:true,upsert:true,runValidators:true,setDefaultsOnInsert:true}
   );
   console.log("Seeded:",saved.slug,"| price:",saved.price);
  }
  console.log("VidyaOne course data seeded successfully.");
 }catch(error){
  console.error("Course seeding failed:",error.message);
  process.exitCode=1;
 }finally{
  await mongoose.disconnect();
 }
}

seedCourses();
