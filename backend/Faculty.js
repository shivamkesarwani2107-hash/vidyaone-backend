import mongoose from "mongoose";
const schema=new mongoose.Schema({
 name:{type:String,required:true,trim:true},designation:{type:String,default:"Faculty"},
 subjects:[String],qualification:{type:String,default:""},experienceYears:{type:Number,min:0,default:null},
 bio:{type:String,default:""},photoUrl:{type:String,default:""},isPublished:{type:Boolean,default:true,index:true}
},{timestamps:true});
export default mongoose.models.Faculty||mongoose.model("Faculty",schema);