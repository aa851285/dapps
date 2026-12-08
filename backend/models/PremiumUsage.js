import mongoose from "mongoose";
const schema=new mongoose.Schema({
 user:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true},
 key:{type:String,required:true},
 used:{type:Number,default:0,min:0},
 activeUntil:{type:Date,default:null}
},{timestamps:true});
schema.index({user:1,key:1},{unique:true});
schema.index({key:1,activeUntil:1});
export default mongoose.model("PremiumUsage",schema);
