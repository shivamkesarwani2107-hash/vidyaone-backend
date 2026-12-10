import mongoose from "mongoose";
let connecting;
export default async function connectDB(){
 if(mongoose.connection.readyState===1)return mongoose.connection;
 if(connecting)return connecting;
 if(!process.env.MONGO_URI)throw new Error("MONGO_URI is missing. Add it to the root .env file.");
 connecting=mongoose.connect(process.env.MONGO_URI,{serverSelectionTimeoutMS:10000});
 try{await connecting;console.log("MongoDB Connected Successfully");return mongoose.connection;}
 catch(e){connecting=null;console.error("MongoDB Connection Failed:",e.message);throw e;}
}