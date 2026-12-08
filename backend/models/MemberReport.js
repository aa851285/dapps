import mongoose from "mongoose";
const schema=new mongoose.Schema({
 reporter:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true},
 target:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true},
 reason:{type:String,enum:["harassment","scam","fake_profile","inappropriate_content","underage","other"],required:true},
 details:{type:String,trim:true,maxlength:1000,default:""},
 status:{type:String,enum:["open","reviewed","dismissed"],default:"open"},
 reviewedBy:{type:mongoose.Schema.Types.ObjectId,ref:"User"},
 reviewedAt:Date,
 reviewNote:{type:String,trim:true,maxlength:500,default:""}
},{timestamps:true});
schema.index({reporter:1,target:1},{unique:true,partialFilterExpression:{status:"open"}});
schema.index({status:1,createdAt:-1});
export default mongoose.model("MemberReport",schema);
