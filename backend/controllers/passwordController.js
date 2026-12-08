import {randomBytes,createHash} from "node:crypto";
import bcrypt from "bcryptjs";
import {z} from "zod";
import User from "../models/User.js";
import {mailConfigured,sendResetMail} from "../services/mailer.js";
import {clearSession} from "../utils/authToken.js";
const digest=token=>createHash("sha256").update(token).digest("hex");
const requestSchema=z.object({email:z.email().max(254)}).strict();
const resetSchema=z.object({token:z.string().regex(/^[a-f0-9]{64}$/),password:z.string().min(10).max(128).refine(p=>Buffer.byteLength(p,"utf8")<=72,"Password must be at most 72 UTF-8 bytes.")}).strict();
const generic="If an eligible account exists, a password reset email will be sent.";
export async function forgotPassword(req,res){
 const parsed=requestSchema.safeParse(req.body);
 if(!parsed.success)return res.status(400).json({success:false,message:"Enter a valid email address."});
 if(!mailConfigured())return res.status(503).json({success:false,message:"Password recovery is temporarily unavailable. Please contact support."});
 try{
  const token=randomBytes(32).toString("hex"),hash=digest(token),now=new Date();
  // A cooldown applies per account, independent of the requesting IP.
  const user=await User.findOneAndUpdate({email:parsed.data.email.toLowerCase().trim(),isActive:true,$or:[{resetRequestedAt:{$exists:false}},{resetRequestedAt:{$lte:new Date(now.getTime()-120000)}}]},{$set:{resetTokenHash:hash,resetTokenExpiresAt:new Date(now.getTime()+1800000),resetRequestedAt:now}},{new:true}).select("email").lean();
  // Respond before SMTP delivery so the response does not reveal account existence through mail latency.
  res.status(202).json({success:true,message:generic});
  if(user){
   try{await sendResetMail(user.email,token);}
   catch(e){console.error("Password recovery mail failed:",e.code||"SMTP_ERROR");await User.updateOne({_id:user._id,resetTokenHash:hash},{$unset:{resetTokenHash:1,resetTokenExpiresAt:1}}).catch(()=>{});}
  }
 }catch(e){console.error("Password recovery failed:",e.code||"RECOVERY_ERROR");if(!res.headersSent)return res.status(503).json({success:false,message:"Password recovery is temporarily unavailable."});}
}
export async function resetPassword(req,res){
 const parsed=resetSchema.safeParse(req.body);
 if(!parsed.success)return res.status(400).json({success:false,message:"Invalid link or password. Use at least 10 characters and no more than 72 UTF-8 bytes."});
 try{
  const hash=digest(parsed.data.token);
  const filter={resetTokenHash:hash,resetTokenExpiresAt:{$gt:new Date()},isActive:true};
  if(!await User.exists(filter))return res.status(400).json({success:false,message:"This recovery link is invalid, expired or already used."});
  // Atomic update consumes the token and invalidates previous sessions together.
  // findOneAndUpdate bypasses the model save hook, so hash explicitly.
  const password=await bcrypt.hash(parsed.data.password,12);
  const user=await User.findOneAndUpdate({...filter,resetTokenExpiresAt:{$gt:new Date()}},{$set:{password},$unset:{resetTokenHash:1,resetTokenExpiresAt:1},$inc:{sessionVersion:1}},{new:true}).select("_id");
  if(!user)return res.status(400).json({success:false,message:"This recovery link is invalid, expired or already used."});
  clearSession(res);
  req.app.get("io")?.in("user:"+String(user._id)).disconnectSockets(true);
  return res.json({success:true,message:"Password changed. Sign in using your new password."});
 }catch(e){console.error("Password reset failed:",e.code||"RESET_ERROR");return res.status(500).json({success:false,message:"Unable to reset password. Try again."});}
}
