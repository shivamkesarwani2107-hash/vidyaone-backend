import mongoose from "mongoose";
const courseSchema=new mongoose.Schema({
 title:{type:String,required:true,trim:true},slug:{type:String,required:true,unique:true,lowercase:true,trim:true,index:true},
 category:{type:String,default:"General"},tagline:{type:String,default:""},description:{type:String,default:""},
 duration:{type:String,default:""},mode:{type:String,default:"Online"},level:{type:String,default:"All levels"},
 price:{type:Number,min:0,default:0},highlights:[String],
 subjects:[{_id:false,name:{type:String,required:true},topics:[String]}],
 examPattern:[{_id:false,stage:{type:String,required:true},description:{type:String,default:""}}],
 eligibility:{type:String,default:""},faqs:[{_id:false,question:String,answer:String}],
 materials:[{title:{type:String,required:true},description:{type:String,default:""},fileUrl:{type:String,default:""},order:{type:Number,default:0}}],
 featured:{type:Boolean,default:false},isPublished:{type:Boolean,default:true,index:true}
},{timestamps:true});
export default mongoose.models.Course||mongoose.model("Course",courseSchema);