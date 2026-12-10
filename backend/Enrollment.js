import mongoose from "mongoose";
const schema=new mongoose.Schema({
 user:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true,index:true},
 course:{type:mongoose.Schema.Types.ObjectId,ref:"Course",required:true},courseName:{type:String,required:true},
 studentName:{type:String,required:true,trim:true},email:{type:String,required:true,lowercase:true,trim:true},
 phone:{type:String,required:true,trim:true},amount:{type:Number,required:true,min:0},currency:{type:String,default:"INR"},
 razorpayOrderId:{type:String,required:true,unique:true},razorpayPaymentId:{type:String,default:""},
 paymentStatus:{type:String,enum:["Pending","Paid","Failed","Cancelled","Refunded"],default:"Pending"},
 status:{type:String,enum:["Pending","Active","Cancelled","Completed"],default:"Pending"},paidAt:{type:Date,default:null}
},{timestamps:true});
schema.index({user:1,createdAt:-1});
export default mongoose.models.Enrollment||mongoose.model("Enrollment",schema);