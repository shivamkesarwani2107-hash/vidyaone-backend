import mongoose from "mongoose";
const schema=new mongoose.Schema({
 enrollment:{type:mongoose.Schema.Types.ObjectId,ref:"Enrollment",required:true,index:true},
 user:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true,index:true},
 razorpayOrderId:{type:String,required:true,unique:true},razorpayPaymentId:{type:String,default:""},
 amount:{type:Number,required:true,min:0},currency:{type:String,default:"INR"},
 status:{type:String,enum:["Created","Paid","Failed","Cancelled","Refunded"],default:"Created"},
 failureType:{type:String,default:""},reason:{type:String,default:""},paidAt:{type:Date,default:null}
},{timestamps:true});
export default mongoose.models.Payment||mongoose.model("Payment",schema);