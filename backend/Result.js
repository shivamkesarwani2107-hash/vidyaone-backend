import mongoose from "mongoose";
const schema=new mongoose.Schema({
 studentName:{type:String,required:true,trim:true},examName:{type:String,required:true,trim:true},
 resultYear:{type:String,required:true},achievement:{type:String,required:true},
 rankOrScore:{type:String,default:""},story:{type:String,default:""},photoUrl:{type:String,default:""},
 publicationConsent:{type:Boolean,default:false},isPublished:{type:Boolean,default:false,index:true}
},{timestamps:true});
export default mongoose.models.Result||mongoose.model("Result",schema);