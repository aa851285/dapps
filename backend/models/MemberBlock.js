import mongoose from "mongoose";
const schema=new mongoose.Schema({
  actor:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true},
  target:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true}
},{timestamps:true});
schema.index({actor:1,target:1},{unique:true});
schema.index({target:1,actor:1});
const MemberBlock=mongoose.model("MemberBlock",schema);
export default MemberBlock;
export async function blockedIds(userId){
  const rows=await MemberBlock.find({$or:[{actor:userId},{target:userId}]}).select("actor target").lean();
  return rows.map(row=>String(row.actor)===String(userId)?row.target:row.actor);
}
export async function isBlocked(a,b){
  return Boolean(await MemberBlock.exists({$or:[{actor:a,target:b},{actor:b,target:a}]}));
}
