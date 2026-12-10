import mongoose from "mongoose";
const schema=new mongoose.Schema({
 name:{type:String,required:true,trim:true,maxlength:100},email:{type:String,required:true,trim:true,lowercase:true},
 phone:{type:String,default:"",trim:true},enquiryType:{type:String,default:"General enquiry",trim:true},
 message:{type:String,required:true,trim:true,maxlength:3000},
 status:{type:String,enum:["New","In Progress","Resolved"],default:"New"}
},{timestamps:true});
export default mongoose.models.ContactEnquiry||mongoose.model("ContactEnquiry",schema);