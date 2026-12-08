import express from "express";
import mongoose from "mongoose";
import {rateLimit} from "express-rate-limit";
import {protect} from "../middleware/authMiddleware.js";
import {requirePhotoOrigin} from "../middleware/photoOrigin.js";
import MemberBlock from "../models/MemberBlock.js";
import User from "../models/User.js";
import MemberReport from "../models/MemberReport.js";
import Match from "../models/Match.js";
const router=express.Router();
router.use(protect);
const limiter=rateLimit({windowMs:60000,limit:20,standardHeaders:"draft-8",legacyHeaders:false});
const valid=(id)=>typeof id==="string" && /^[a-f0-9]{24}$/i.test(id) && mongoose.isValidObjectId(id);
router.get("/blocks",async(req,res)=>{
  try{
    const rows=await MemberBlock.find({actor:req.user._id}).sort({createdAt:-1}).limit(500).populate("target","name").lean();
    return res.json({success:true,blocks:rows.filter(x=>x.target).map(x=>({userId:String(x.target._id),name:x.target.name,createdAt:x.createdAt}))});
  }catch{return res.status(500).json({success:false,message:"Unable to load blocked members."});}
});
router.post("/blocks/:userId",requirePhotoOrigin,limiter,async(req,res)=>{
  try{
    const id=req.params.userId;
    if(!valid(id)||id.toLowerCase()===String(req.user._id))return res.status(400).json({success:false,message:"Invalid member."});
    if(!await User.exists({_id:id,role:"user"}))return res.status(404).json({success:false,message:"Member unavailable."});
    await MemberBlock.updateOne({actor:req.user._id,target:id},{$setOnInsert:{actor:req.user._id,target:id}},{upsert:true}).catch(e=>{if(e.code!==11000)throw e;});
    return res.json({success:true,message:"Member blocked."});
  }catch{return res.status(500).json({success:false,message:"Unable to block member."});}
});
router.delete("/blocks/:userId",requirePhotoOrigin,limiter,async(req,res)=>{
  try{
    if(!valid(req.params.userId))return res.status(400).json({success:false,message:"Invalid member."});
    await MemberBlock.deleteOne({actor:req.user._id,target:req.params.userId});
    return res.json({success:true,message:"Member unblocked."});
  }catch{return res.status(500).json({success:false,message:"Unable to unblock member."});}
});
router.post("/reports/:userId",requirePhotoOrigin,limiter,async(req,res)=>{
 try{
  const id=req.params.userId,{reason,details=""}=req.body||{};
  if(!valid(id)||id.toLowerCase()===String(req.user._id)||!["harassment","scam","fake_profile","inappropriate_content","underage","other"].includes(reason)||typeof details!=="string"||details.length>1000)return res.status(400).json({success:false,message:"Invalid report."});
  if(!await User.exists({_id:id,role:"user"}))return res.status(404).json({success:false,message:"Member unavailable."});
  await MemberReport.create({reporter:req.user._id,target:id,reason,details:details.trim()});
  return res.status(201).json({success:true,message:"Report submitted for review."});
 }catch(e){if(e.code===11000)return res.status(409).json({success:false,message:"You already have an open report for this member."});return res.status(500).json({success:false,message:"Unable to submit report."});}
});
router.get("/reports",async(req,res)=>{
 try{const rows=await MemberReport.find({reporter:req.user._id}).sort({createdAt:-1}).limit(100).select("reason status createdAt reviewedAt").lean();return res.json({success:true,reports:rows});}
 catch{return res.status(500).json({success:false,message:"Unable to load reports."});}
});
router.patch("/matches/:matchId/unmatch",requirePhotoOrigin,limiter,async(req,res)=>{
 try{
  if(!valid(req.params.matchId))return res.status(400).json({success:false,message:"Invalid match."});
  const match=await Match.findOneAndUpdate({_id:req.params.matchId,members:req.user._id,status:"active"},{$set:{status:"unmatched"}},{new:true,runValidators:true});
  if(!match){
   if(await Match.exists({_id:req.params.matchId,members:req.user._id,status:"unmatched"}))return res.json({success:true,message:"Match already closed."});
   return res.status(404).json({success:false,message:"Match unavailable."});
  }
  return res.json({success:true,message:"Match closed."});
 }catch{return res.status(500).json({success:false,message:"Unable to unmatch."});}
});
export default router;
