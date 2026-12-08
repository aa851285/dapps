import PremiumUsage from "../../models/PremiumUsage.js";
import {getMembershipDetails} from "./membershipService.js";
const dateKey=()=>new Date().toISOString().slice(0,10);
const monthKey=()=>new Date().toISOString().slice(0,7);
const superLimit=user=>({free:0,plus:3,vip:10}[getMembershipDetails(user).plan]||0);
const boostLimit=user=>getMembershipDetails(user).features.monthlyBoosts||0;
async function ensure(user,key){
 await PremiumUsage.updateOne({user,key},{$setOnInsert:{user,key,used:0}},{upsert:true}).catch(e=>{if(e.code!==11000)throw e;});
}
export async function premiumQuota(user){
 const [daily,monthly,previous]=await Promise.all([
 PremiumUsage.findOne({user:user._id,key:"super:"+dateKey()}).lean(),
 PremiumUsage.findOne({user:user._id,key:"boost:"+monthKey()}).lean(),
 PremiumUsage.findOne({user:user._id,key:"boost-active",activeUntil:{$gt:new Date()}}).lean()
 ]);
 const sl=superLimit(user),bl=boostLimit(user);
 return {superLikes:{limit:sl,remaining:Math.max(0,sl-(daily?.used||0))},boosts:{limit:bl,remaining:Math.max(0,bl-(monthly?.used||0)),activeUntil:previous?.activeUntil||null}};
}
export async function reserveSuperLike(user){
 const limit=superLimit(user),key="super:"+dateKey();
 if(!limit)return null;
 await ensure(user._id,key);
 const row=await PremiumUsage.findOneAndUpdate({user:user._id,key,used:{$lt:limit}},{$inc:{used:1}},{returnDocument:"after"});
 return row?key:null;
}
export async function releaseSuperLike(user,key){
 if(key)await PremiumUsage.updateOne({user,key,used:{$gt:0}},{$inc:{used:-1}});
}
// One durable monthly counter also stores the boost expiration.
// A separate global lock prevents two boosts across a month boundary.
export async function activateBoost(user){
 const limit=boostLimit(user),key="boost:"+monthKey();
 if(!limit)return false;
 await ensure(user._id,key);
 await ensure(user._id,"boost-active");
 const now=new Date(),until=new Date(now.getTime()+30*60*1000);
 const lock=await PremiumUsage.findOneAndUpdate({user:user._id,key:"boost-active",$or:[{activeUntil:null},{activeUntil:{$lte:now}}]},{$set:{activeUntil:until}},{returnDocument:"after"});
 if(!lock)return false;
 try{
 const row=await PremiumUsage.findOneAndUpdate({user:user._id,key,used:{$lt:limit}},{$inc:{used:1}},{returnDocument:"after"});
 if(row)return true;
 }catch(e){await PremiumUsage.updateOne({user:user._id,key:"boost-active",activeUntil:until},{$set:{activeUntil:null}});throw e;}
 await PremiumUsage.updateOne({user:user._id,key:"boost-active",activeUntil:until},{$set:{activeUntil:null}});
 return false;
}
export async function activeBoostUsers(){
 return PremiumUsage.find({key:"boost-active",activeUntil:{$gt:new Date()}}).select("user").lean();
}
