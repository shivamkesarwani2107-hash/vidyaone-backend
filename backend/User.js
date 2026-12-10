import mongoose from "mongoose";
const schema=new mongoose.Schema({
 name:{type:String,required:true,trim:true,minlength:2,maxlength:100},
 email:{type:String,required:true,unique:true,lowercase:true,trim:true,index:true},
 phone:{type:String,required:true,trim:true},password:{type:String,required:true,select:false},
 lastLoginAt:{type:Date,default:null}
},{timestamps:true});
export default mongoose.models.User||mongoose.model("User",schema);