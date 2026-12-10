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
 other:2999,
 "rrb-ntpc":2999,
 "rrb-group-d":2999,
 "rrb-alp-technician":2999,
 "rrb-je":2999,
 "rpf-constable-si":2999,
 "nda-na":2999,
 cds:2999,
 afcat:2999,
 "upsc-capf-ac":2999,
 "ctet-state-tet":2999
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
  highlights:["RRB NTPC","RRB Group D","RRB ALP and Technician","RRB Junior Engineer","RPF Constable and SI","NDA and Naval Academy","Combined Defence Services","AFCAT","UPSC CAPF Assistant Commandant","CTET and State TET"],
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


const additionalCourses = [
 {
  slug:"rrb-ntpc",title:"RRB NTPC Preparation",category:"Other Government Exams",
  tagline:"Prepare for Railway Non-Technical Popular Categories recruitment.",
  description:"A structured programme for Railway RRB NTPC graduate and undergraduate level posts, with focused preparation in mathematics, general intelligence and reasoning, and general awareness.",
  duration:"8 Months",level:"Beginner to Advanced",mode:"Online",
  highlights:["RRB NTPC CBT preparation","Mathematics and arithmetic practice","General Intelligence and Reasoning","General Awareness and current affairs","Previous-year question practice","Mock tests and exam strategy"],
  subjects:[
   {name:"Mathematics",topics:["Number System","Decimals and Fractions","Percentage","Ratio and Proportion","Profit and Loss","Simple and Compound Interest","Time and Work","Time and Distance","Mensuration","Data Interpretation"]},
   {name:"General Intelligence and Reasoning",topics:["Analogies","Number and Alphabet Series","Coding and Decoding","Mathematical Operations","Relationships","Syllogism","Puzzle","Statement and Conclusion"]},
   {name:"General Awareness",topics:["Current Events","Indian History","Indian Geography","Indian Polity","Indian Economy","General Science","Art and Culture","Important Organisations"]}
  ],
  examPattern:[
   {stage:"CBT 1",description:"Computer-based screening test covering General Awareness, Mathematics and General Intelligence and Reasoning."},
   {stage:"CBT 2",description:"Second-stage computer-based examination with a higher level of questions, as prescribed for the notified post."},
   {stage:"Skill or Aptitude Test",description:"Typing Skill Test or Computer Based Aptitude Test applies only to specified posts."},
   {stage:"Document Verification and Medical",description:"Candidates complete the applicable verification and medical fitness stages under the recruitment notification."}
  ],
  eligibility:"Educational qualification, age limits and post-wise conditions differ between graduate and undergraduate vacancies. Check the latest RRB NTPC notification before applying.",
  faqs:[
   {question:"Does this programme cover graduate and undergraduate NTPC posts?",answer:"The preparation plan covers the common NTPC subjects. Post-specific requirements and selection stages should be checked in the relevant RRB notification."},
   {question:"Are typing and aptitude tests included?",answer:"The course explains preparation for applicable skill and aptitude tests. These stages apply only to the posts specified by RRB."}
  ],
  featured:false
 },
 {
  slug:"rrb-group-d",title:"RRB Group D Preparation",category:"Other Government Exams",
  tagline:"Build your foundation for Railway Level 1 recruitment.",
  description:"A focused preparation programme for Railway RRB Group D Level 1 recruitment, covering mathematics, reasoning, general science and general awareness.",
  duration:"7 Months",level:"Beginner to Advanced",mode:"Online",
  highlights:["RRB Group D CBT preparation","Mathematics fundamentals","Reasoning and general intelligence","Class 10 level general science","General awareness and current affairs","PET orientation and mock tests"],
  subjects:[
   {name:"Mathematics",topics:["Number System","BODMAS","Fractions","LCM and HCF","Percentage","Ratio and Proportion","Mensuration","Time and Work","Time and Distance","Simple Interest"]},
   {name:"General Intelligence and Reasoning",topics:["Analogy","Series","Coding and Decoding","Relationships","Syllogism","Venn Diagrams","Direction Sense","Classification","Puzzles"]},
   {name:"General Science",topics:["Physics Basics","Chemistry Basics","Life Science","Human Body","Motion and Force","Electricity","Environment and Ecology"]},
   {name:"General Awareness",topics:["Current Affairs","Indian History","Geography","Indian Constitution","Economy","Sports","Science and Technology"]}
  ],
  examPattern:[
   {stage:"Computer Based Test",description:"Objective examination covering Mathematics, General Intelligence and Reasoning, General Science and General Awareness."},
   {stage:"Physical Efficiency Test",description:"Candidates shortlisted from CBT complete the applicable physical efficiency test as laid down in the notification."},
   {stage:"Document Verification and Medical",description:"Final stages include document verification and the prescribed medical examination."}
  ],
  eligibility:"Educational qualification, age limits, physical standards and other conditions must be checked in the latest RRB Level 1 notification.",
  faqs:[
   {question:"Is physical test preparation covered?",answer:"The programme provides an overview and preparation guidance for the applicable PET requirements. Physical training is the candidate's responsibility."},
   {question:"What level of science is covered?",answer:"The planned science topics focus on foundational school-level Physics, Chemistry and Life Science."}
  ],
  featured:false
 },
 {
  slug:"rrb-alp-technician",title:"RRB ALP & Technician Preparation",category:"Other Government Exams",
  tagline:"Prepare for Assistant Loco Pilot and Technician recruitment.",
  description:"A technical recruitment preparation programme for RRB Assistant Loco Pilot and Technician vacancies, with common aptitude subjects and technical foundation topics.",
  duration:"9 Months",level:"Beginner to Advanced",mode:"Online",
  highlights:["RRB ALP and Technician exam orientation","Mathematics and mental ability","General Science and reasoning","Basic science and engineering concepts","CBT and aptitude-test guidance","Practice sets and mock tests"],
  subjects:[
   {name:"Mathematics",topics:["Number System","Percentage","Ratio and Proportion","Algebra","Geometry","Mensuration","Time and Work","Time and Distance"]},
   {name:"Mental Ability",topics:["Analogy","Classification","Series","Coding and Decoding","Direction","Blood Relations","Puzzles","Spatial Visualisation"]},
   {name:"General Science",topics:["Physics","Chemistry","Life Science","Units and Measurements","Electricity","Heat","Basic Scientific Principles"]},
   {name:"Basic Engineering and Technical Awareness",topics:["Engineering Drawing Basics","Tools and Workshop Concepts","Electrical Fundamentals","Mechanical Fundamentals","Safety Practices","Trade-related Fundamentals"]}
  ],
  examPattern:[
   {stage:"CBT 1",description:"Common screening examination covering Mathematics, Mental Ability, General Science and General Awareness."},
   {stage:"CBT 2",description:"Applicable technical and non-technical sections are conducted as prescribed for the notified post and trade."},
   {stage:"CBAT for ALP",description:"Assistant Loco Pilot candidates who qualify the required stages appear for the Computer Based Aptitude Test, where applicable."},
   {stage:"Document Verification and Medical",description:"Candidates complete the applicable verification and medical fitness requirements."}
  ],
  eligibility:"Technical qualifications, trade requirements, age limits and medical standards vary by ALP or Technician post. Refer to the relevant RRB notification.",
  faqs:[
   {question:"Are ALP and Technician the same recruitment?",answer:"They are distinct posts and may have different trade, qualification and selection requirements. This course provides shared foundations and explains post-specific stages."},
   {question:"Is technical trade preparation included?",answer:"Foundational technical topics are outlined. The detailed trade syllabus must follow the exact recruitment notification."}
  ],
  featured:false
 },
 {
  slug:"rrb-je",title:"RRB Junior Engineer Preparation",category:"Other Government Exams",
  tagline:"Build technical and non-technical skills for Railway JE.",
  description:"A preparation programme for Railway Recruitment Board Junior Engineer and related technical posts, combining common CBT subjects with branch-focused technical study.",
  duration:"10 Months",level:"Beginner to Advanced",mode:"Online",
  highlights:["RRB JE CBT 1 preparation","Technical CBT 2 foundation","Mathematics and reasoning","General awareness and science","Civil, Mechanical and Electrical foundations","Previous-year practice and mock tests"],
  subjects:[
   {name:"CBT 1 Common Subjects",topics:["Mathematics","General Intelligence and Reasoning","General Awareness","General Science"]},
   {name:"Civil Engineering Foundation",topics:["Building Materials","Surveying","Strength of Materials","Structural Engineering Basics","Concrete Technology","Soil Mechanics","Environmental Engineering"]},
   {name:"Mechanical Engineering Foundation",topics:["Engineering Mechanics","Thermodynamics","Fluid Mechanics","Manufacturing Processes","Machine Design Basics","Theory of Machines"]},
   {name:"Electrical Engineering Foundation",topics:["Circuit Theory","Electrical Machines","Power Systems","Measurements","Control Systems Basics","Electrical and Electronics Fundamentals"]}
  ],
  examPattern:[
   {stage:"CBT 1",description:"Common computer-based screening test covering Mathematics, Reasoning, General Awareness and General Science."},
   {stage:"CBT 2",description:"Second-stage examination includes technical abilities relevant to the notified engineering discipline along with other prescribed sections."},
   {stage:"Document Verification and Medical",description:"Shortlisted candidates complete document verification and the applicable medical examination."}
  ],
  eligibility:"An appropriate engineering diploma or degree and other conditions may be required depending on the post. Check the latest RRB JE notification and discipline-wise eligibility.",
  faqs:[
   {question:"Which engineering branches are covered?",answer:"The course outline includes foundation topics for Civil, Mechanical and Electrical Engineering. The official notification determines the eligible disciplines and detailed syllabus."},
   {question:"Does this course include CBT 1 and CBT 2?",answer:"The preparation structure covers common CBT 1 subjects and branch-focused CBT 2 foundations."}
  ],
  featured:false
 },
 {
  slug:"rpf-constable-si",title:"RPF Constable & SI Preparation",category:"Other Government Exams",
  tagline:"Prepare for Railway Protection Force recruitment.",
  description:"A recruitment-focused programme for Railway Protection Force Constable and Sub-Inspector examinations, combining general awareness, arithmetic and reasoning with selection-stage orientation.",
  duration:"7 Months",level:"Beginner to Advanced",mode:"Online",
  highlights:["RPF Constable and SI CBT preparation","Arithmetic and numerical ability","General awareness and current affairs","General intelligence and reasoning","Physical test orientation","Mock tests and revision"],
  subjects:[
   {name:"Arithmetic",topics:["Number System","Percentage","Ratio and Proportion","Average","Profit and Loss","Simple Interest","Time and Work","Time and Distance"]},
   {name:"General Awareness",topics:["Current Events","Indian History","Geography","Polity and Constitution","Indian Economy","General Science","Sports and Culture"]},
   {name:"General Intelligence and Reasoning",topics:["Analogy","Series","Coding and Decoding","Relationships","Syllogism","Spatial Visualisation","Puzzles","Decision Making"]},
   {name:"Physical Test Awareness",topics:["PET and PMT overview","Fitness preparation guidance","Document checklist","Medical standards overview"]}
  ],
  examPattern:[
   {stage:"Computer Based Test",description:"Objective examination covering Arithmetic, General Awareness and General Intelligence and Reasoning."},
   {stage:"Physical Efficiency and Measurement Tests",description:"Shortlisted candidates complete the applicable PET and PMT standards for the selected post."},
   {stage:"Document Verification and Medical",description:"Candidates complete document checks and medical fitness requirements as specified by RPF."}
  ],
  eligibility:"Constable and SI posts have different educational, age and physical requirements. Check the latest RPF recruitment notification before applying.",
  faqs:[
   {question:"Does the course cover both Constable and SI?",answer:"Yes. Common written-test subjects are covered, with guidance to review the separate physical and eligibility requirements for each post."},
   {question:"Will this course guarantee physical-test qualification?",answer:"No. The course provides information and preparation guidance; candidates must independently meet the official PET and PMT standards."}
  ],
  featured:false
 },
 {
  slug:"nda-na",title:"NDA & Naval Academy Preparation",category:"Other Government Exams",
  tagline:"Prepare for the National Defence Academy entrance examination.",
  description:"A structured programme for the UPSC National Defence Academy and Naval Academy examination, with Mathematics, English, general knowledge and SSB orientation.",
  duration:"10 Months",level:"Beginner to Advanced",mode:"Online",
  highlights:["NDA and NA Mathematics","English language preparation","Physics and Chemistry fundamentals","History and Geography","Current affairs and general knowledge","Written exam and SSB orientation"],
  subjects:[
   {name:"Mathematics",topics:["Algebra","Matrices and Determinants","Trigonometry","Analytical Geometry","Differential Calculus","Integral Calculus","Vector Algebra","Statistics and Probability"]},
   {name:"English",topics:["Grammar","Vocabulary","Comprehension","Sentence Improvement","Error Detection","Usage and Cohesion"]},
   {name:"General Knowledge",topics:["Physics","Chemistry","General Science","Indian History","Geography","Current Events","Defence Awareness"]}
  ],
  examPattern:[
   {stage:"Written Examination - Mathematics",description:"Objective Mathematics paper covering the topics prescribed in the UPSC NDA and NA syllabus."},
   {stage:"Written Examination - General Ability Test",description:"Objective paper with English and General Knowledge components."},
   {stage:"SSB Interview",description:"Candidates qualifying the written stage are assessed through the Services Selection Board process."},
   {stage:"Medical and Final Merit",description:"Medical fitness and final merit are governed by the official recruitment process."}
  ],
  eligibility:"NDA and Naval Academy eligibility differs by service, educational subjects, age and other conditions. Check the latest UPSC NDA and NA notification.",
  faqs:[
   {question:"Is Mathematics included?",answer:"Yes. Mathematics is a core part of the written preparation plan."},
   {question:"Does the course include SSB preparation?",answer:"The programme includes SSB process orientation and introductory preparation guidance. SSB assessment requires broader personal preparation."}
  ],
  featured:false
 },
 {
  slug:"cds",title:"Combined Defence Services (CDS) Preparation",category:"Other Government Exams",
  tagline:"Prepare for IMA, INA, AFA and OTA entry through CDS.",
  description:"A focused preparation programme for the UPSC Combined Defence Services examination, covering English, General Knowledge, Elementary Mathematics where applicable, and SSB orientation.",
  duration:"10 Months",level:"Beginner to Advanced",mode:"Online",
  highlights:["CDS English preparation","General Knowledge and current affairs","Elementary Mathematics for applicable academies","Previous-year question practice","Written examination strategy","SSB interview orientation"],
  subjects:[
   {name:"English",topics:["Reading Comprehension","Grammar","Vocabulary","Sentence Arrangement","Error Detection","Synonyms and Antonyms"]},
   {name:"General Knowledge",topics:["Indian History","Geography","Indian Polity","Economy","General Science","Environment","Current Affairs"]},
   {name:"Elementary Mathematics",topics:["Arithmetic","Algebra","Geometry","Trigonometry","Mensuration","Statistics"]}
  ],
  examPattern:[
   {stage:"Written Examination",description:"IMA, INA and AFA papers include English, General Knowledge and Elementary Mathematics. OTA candidates have English and General Knowledge papers; check the current notification."},
   {stage:"SSB Interview",description:"Written-test qualifiers proceed to the Services Selection Board assessment."},
   {stage:"Medical Examination and Merit",description:"Medical standards and final merit are determined under the relevant service and UPSC notification."}
  ],
  eligibility:"CDS eligibility depends on the academy, educational qualification, age, marital status and other conditions. Review the latest UPSC CDS notification.",
  faqs:[
   {question:"Is Mathematics compulsory for every CDS academy?",answer:"No. The written examination structure differs for OTA and the other academies. Check the current notification for the academy you select."},
   {question:"Which academies are associated with CDS?",answer:"The examination is associated with IMA, INA, AFA and OTA, subject to the vacancies and conditions in the relevant notification."}
  ],
  featured:false
 },
 {
  slug:"afcat",title:"AFCAT Preparation",category:"Other Government Exams",
  tagline:"Prepare for Indian Air Force officer entry through AFCAT.",
  description:"A preparation programme for the Air Force Common Admission Test, with English, General Awareness, Numerical Ability, Reasoning and Military Aptitude foundations.",
  duration:"8 Months",level:"Beginner to Advanced",mode:"Online",
  highlights:["AFCAT exam pattern orientation","English and verbal ability","General awareness and current affairs","Numerical ability","Reasoning and military aptitude","AFSB interview orientation"],
  subjects:[
   {name:"English",topics:["Comprehension","Error Detection","Sentence Completion","Synonyms and Antonyms","Cloze Test","Vocabulary"]},
   {name:"General Awareness",topics:["History","Geography","Polity","Economy","Science and Technology","Current Affairs","Defence Awareness"]},
   {name:"Numerical Ability",topics:["Percentage","Profit and Loss","Ratio and Proportion","Average","Time and Work","Time and Distance","Number System"]},
   {name:"Reasoning and Military Aptitude",topics:["Verbal Reasoning","Non-Verbal Reasoning","Spatial Ability","Pattern Recognition","Analogy","Classification"]}
  ],
  examPattern:[
   {stage:"AFCAT Written Examination",description:"Online objective examination covering English, General Awareness, Numerical Ability and Reasoning and Military Aptitude."},
   {stage:"AFSB Selection",description:"Candidates shortlisted from the written examination complete the applicable Air Force Selection Board stages."},
   {stage:"Medical and Final Merit",description:"Medical assessment and final selection follow the current Indian Air Force notification."}
  ],
  eligibility:"Branch-wise educational qualifications, subject requirements, age limits and medical standards differ. Check the current Indian Air Force AFCAT notification.",
  faqs:[
   {question:"Does AFCAT preparation include AFSB?",answer:"The course includes an introduction to the AFSB process and preparation guidance. AFSB is a separate assessment stage."},
   {question:"Are eligibility requirements identical for all branches?",answer:"No. Flying and Ground Duty branches have different qualification and medical requirements."}
  ],
  featured:false
 },
 {
  slug:"upsc-capf-ac",title:"UPSC CAPF Assistant Commandant Preparation",category:"Other Government Exams",
  tagline:"Prepare for Assistant Commandant recruitment in Central Armed Police Forces.",
  description:"A focused programme for the UPSC Central Armed Police Forces Assistant Commandant examination, with General Ability, Intelligence, comprehension, essay and interview preparation foundations.",
  duration:"10 Months",level:"Beginner to Advanced",mode:"Online",
  highlights:["CAPF Paper I General Ability and Intelligence","Paper II essay and comprehension practice","Indian polity, history and geography","Current affairs and internal security","Writing practice and mock tests","Physical and interview-stage orientation"],
  subjects:[
   {name:"General Ability and Intelligence",topics:["General Mental Ability","Logical Reasoning","Quantitative Aptitude","Data Interpretation","General Science","Environment"]},
   {name:"General Studies",topics:["Indian History","Indian Polity","Indian Economy","Geography","Internal Security","Human Rights","Current Affairs"]},
   {name:"Essay and Comprehension",topics:["Essay Writing","Precis Writing","Comprehension","Counter-Arguments","Grammar and Communication"]},
   {name:"Interview and Physical Stage Awareness",topics:["Personality Test Orientation","Communication Skills","PET Overview","Medical Standards Overview"]}
  ],
  examPattern:[
   {stage:"Paper I - General Ability and Intelligence",description:"Objective paper covering general ability, intelligence, science, current affairs, polity, economy, history and geography."},
   {stage:"Paper II - General Studies, Essay and Comprehension",description:"Descriptive paper assessing writing, comprehension and analytical expression."},
   {stage:"Physical Standards and Efficiency Tests",description:"Candidates qualifying the written stage complete the applicable physical tests and medical standards."},
   {stage:"Interview and Final Merit",description:"Personality test and final merit follow the UPSC CAPF recruitment rules."}
  ],
  eligibility:"Educational qualification, age limits, physical standards and other conditions are set in the latest UPSC CAPF notification.",
  faqs:[
   {question:"Does the programme cover both written papers?",answer:"Yes. The study plan includes Paper I objective preparation and Paper II descriptive writing foundations."},
   {question:"Is physical training part of online classes?",answer:"The programme explains the physical stages and standards. Candidates must independently train and meet the official requirements."}
  ],
  featured:false
 },
 {
  slug:"ctet-state-tet",title:"CTET & State TET Preparation",category:"Other Government Exams",
  tagline:"Prepare for teacher eligibility examinations.",
  description:"A teaching-eligibility preparation programme for CTET and relevant State Teacher Eligibility Tests, covering Child Development and Pedagogy, languages, Mathematics, Environmental Studies and subject options.",
  duration:"8 Months",level:"Beginner to Advanced",mode:"Online",
  highlights:["Child Development and Pedagogy","Language I and Language II","Mathematics and Environmental Studies","Science and Social Studies options","Paper I and Paper II orientation","Practice questions and mock tests"],
  subjects:[
   {name:"Child Development and Pedagogy",topics:["Child Development","Learning and Pedagogy","Inclusive Education","Understanding Learners","Assessment and Evaluation"]},
   {name:"Languages",topics:["Language Comprehension","Grammar and Usage","Verbal Ability","Language Pedagogy","Communication Skills"]},
   {name:"Mathematics and Environmental Studies",topics:["Number Concepts","Geometry and Measurement","Teaching Mathematics","Family and Friends","Food and Shelter","Environmental Awareness","EVS Pedagogy"]},
   {name:"Science and Social Studies Options",topics:["Basic Science","Science Pedagogy","History","Geography","Social and Political Life","Social Studies Pedagogy"]}
  ],
  examPattern:[
   {stage:"Paper I",description:"For the applicable primary-stage teacher eligibility level, covering Child Development and Pedagogy, languages, Mathematics and Environmental Studies."},
   {stage:"Paper II",description:"For the applicable upper-primary level, covering Child Development and Pedagogy, languages and the selected Mathematics-Science or Social Studies/Social Science option."},
   {stage:"State TET Variations",description:"State TET structure, language choices, subject options and qualifying rules vary. Follow the relevant state notification."}
  ],
  eligibility:"CTET and individual State TET eligibility depends on the teaching level and prescribed teacher-education qualifications. Check the latest CTET or state examination notification.",
  faqs:[
   {question:"Does this course cover Paper I and Paper II?",answer:"Yes. The programme outlines preparation for both levels, with subject choices depending on the selected paper."},
   {question:"Are all State TET syllabi identical to CTET?",answer:"No. State examinations may differ in language, subject and examination rules. Always review the relevant State TET notification."}
  ],
  featured:false
 }
];

async function seedCourses(){
 try{
  await connectDB();
  for(const courseData of [...courses,...additionalCourses]){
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
