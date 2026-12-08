import MemberReport from "../models/MemberReport.js";

import mongoose from "mongoose";

import User from "../models/User.js";
import Profile from "../models/Profile.js";
import Match from "../models/Match.js";
import AuditLog from "../models/AuditLog.js";
import Subscription from "../models/Subscription.js";

const validId = (id) => mongoose.isValidObjectId(id);

const sendServerError = (res, error) => {
  console.error("Admin API:", error.message);

  return res.status(500).json({
    success: false,
    message: "Unable to complete admin request.",
  });
};

const serializeMember = (user, profile) => {
  const photos = profile?.photos || [];

  const primary =
    photos.find((photo) => photo.isPrimary) ||
    photos[0];

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    emailVerified: user.emailVerified,
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt,
    membership: user.membership,
    verificationStatus: user.identityVerification?.status || "none",
    profile: profile
      ? {
          id: profile._id.toString(),
          displayName: profile.displayName,
          bio: profile.bio,
          occupation: profile.occupation,
          education: profile.education,
          location: profile.location,
          interests: profile.interests,
          relationshipGoal: profile.relationshipGoal,
          completionPercentage:
            profile.completionPercentage,
          moderationStatus:
            profile.moderationStatus,
          discoverable:
            profile.visibility?.discoverable ?? false,
          onboardingCompleted:
            profile.onboarding?.completed ?? false,
          photoCount: photos.length,
          primaryPhoto: primary?.url || null,
          photos: photos.map((photo) => ({
            id: photo._id.toString(),
            url: photo.url,
            isPrimary: photo.isPrimary,
          })),
        }
      : null,
  };
};

// GET /api/admin/me
export const adminMe = async (req, res) => {
  return res.json({
    success: true,
    admin: {
      id: req.user._id.toString(),
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    },
  });
};

// GET /api/admin/stats
export const getAdminStats = async (req, res) => {
  try {
    const [
      totalUsers,
      activeUsers,
      pendingProfiles,
      approvedProfiles,
      rejectedProfiles,
      totalMatches,
      freeMembers,
      plusMembers,
      vipMembers,
    ] = await Promise.all([
      User.countDocuments({ role: "user" }),
      User.countDocuments({
        role: "user",
        isActive: true,
      }),
      Profile.countDocuments({
        moderationStatus: "pending",
        "onboarding.completed": true,
      }),
      Profile.countDocuments({
        moderationStatus: "approved",
      }),
      Profile.countDocuments({
        moderationStatus: "rejected",
      }),
      Match.countDocuments({ status: "active" }),
      User.countDocuments({
        role: "user",
        "membership.plan": "free",
      }),
      User.countDocuments({
        role: "user",
        "membership.plan": "plus",
      }),
      User.countDocuments({
        role: "user",
        "membership.plan": "vip",
      }),
    ]);

    return res.json({
      success: true,
      stats: {
        totalUsers,
        activeUsers,
        pendingProfiles,
        approvedProfiles,
        rejectedProfiles,
        totalMatches,
        memberships: {
          free: freeMembers,
          plus: plusMembers,
          vip: vipMembers,
        },
      },
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

// GET /api/admin/members
export const getMembers = async (req, res) => {
  try {
    const page = Math.max(
      1,
      Number.parseInt(req.query.page, 10) || 1
    );

    const limit = 12;

    const search =
      typeof req.query.search === "string"
        ? req.query.search.trim().slice(0, 100)
        : "";

    const status =
      typeof req.query.status === "string"
        ? req.query.status
        : "all";

    const filter = { role: "user" };

    if (["active", "suspended"].includes(status)) {
      filter.isActive = status === "active";
    }

    if (["free","plus","vip"].includes(req.query.plan)) filter["membership.plan"] = req.query.plan;
    if (["none","pending","in_review","verified","declined"].includes(req.query.identity)) {
      if (req.query.identity === "none") filter["identityVerification.status"] = {$in:["none",null]};
      else filter["identityVerification.status"] = req.query.identity;
    }
    const sort = req.query.sort === "oldest" ? {createdAt:1,_id:1} : req.query.sort === "name" ? {name:1,_id:1} : req.query.sort === "last_login" ? {lastLoginAt:-1,_id:-1} : {createdAt:-1,_id:-1};
    if (search) {
      const escaped = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [
        { name: { $regex: escaped, $options: "i" } },
        { email: { $regex: escaped, $options: "i" } },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .select(
          "name email role isActive emailVerified " +
          "membership createdAt lastLoginAt identityVerification.status"
        )
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      User.countDocuments(filter),
    ]);

    const profiles = await Profile.find({
      user: { $in: users.map((u) => u._id) },
    }).lean();

    const profileMap = new Map(
      profiles.map((p) => [
        p.user.toString(),
        p,
      ])
    );

    return res.json({
      success: true,
      members: users.map((user) =>
        serializeMember(
          user,
          profileMap.get(user._id.toString())
        )
      ),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

// GET /api/admin/profiles/pending
export const getPendingProfiles = async (req, res) => {
  try {
    const profiles = await Profile.find({
      moderationStatus: "pending",
      "onboarding.completed": true,
    })
      .sort({ updatedAt: 1 })
      .limit(100)
      .populate({
        path: "user",
        select:
          "name email role isActive emailVerified " +
          "membership createdAt lastLoginAt identityVerification.status",
      });

    const members = profiles
      .filter((profile) =>
        profile.user &&
        profile.user.role === "user"
      )
      .map((profile) =>
        serializeMember(profile.user, profile)
      );

    return res.json({
      success: true,
      members,
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

// PATCH /api/admin/profiles/:profileId/review
export const reviewProfile = async (req, res) => {
  try {
    const { profileId } = req.params;
    const { decision, reason = "" } = req.body || {};

    if (!validId(profileId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid profile ID.",
      });
    }

    if (!["approve", "reject"].includes(decision)) {
      return res.status(400).json({
        success: false,
        message: "Decision must be approve or reject.",
      });
    }

    if (
      typeof reason !== "string" ||
      reason.length > 500
    ) {
      return res.status(400).json({
        success: false,
        message: "Review reason is invalid.",
      });
    }

    if (decision === "reject" && !reason.trim()) {
      return res.status(400).json({
        success: false,
        message: "A rejection reason is required.",
      });
    }

    const profile = await Profile.findById(
      profileId
    ).populate("user", "role isActive");

    if (!profile || !profile.user) {
      return res.status(404).json({
        success: false,
        message: "Profile not found.",
      });
    }

    if (profile.user.role !== "user") {
      return res.status(403).json({
        success: false,
        message: "Cannot review administrator profiles.",
      });
    }

    if (profile.moderationStatus !== "pending") {
      return res.status(409).json({
        success: false,
        message: "This profile is no longer pending review.",
      });
    }

    if (decision === "approve") {
      profile.completionPercentage =
        profile.calculateCompletion();

      if (
        !profile.onboarding.completed ||
        profile.completionPercentage !== 100 ||
        profile.photos.length === 0
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Profile must be fully completed before approval.",
        });
      }
    }

    // Conditional update prevents two admins reviewing
    // the same pending profile simultaneously.
    const approved = decision === "approve";

    const updated = await Profile.findOneAndUpdate(
      {
        _id: profileId,
        moderationStatus: "pending",
      },
      {
        $set: {
          moderationStatus: approved
            ? "approved"
            : "rejected",
          "visibility.discoverable":
            approved && profile.user.isActive,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updated) {
      return res.status(409).json({
        success: false,
        message: "Profile has already been reviewed.",
      });
    }

    await AuditLog.create({
      admin: req.user._id,
      targetUser: profile.user._id,
      action: approved
        ? "profile_approved"
        : "profile_rejected",
      reason: reason.trim(),
    });

    return res.json({
      success: true,
      message: approved
        ? "Profile approved successfully."
        : "Profile rejected.",
      moderationStatus: updated.moderationStatus,
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

// PATCH /api/admin/members/:userId/status
export const updateMemberStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    const { isActive, reason = "" } = req.body || {};

    if (
      !validId(userId) ||
      typeof isActive !== "boolean" ||
      typeof reason !== "string" ||
      reason.length > 500
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid account status request.",
      });
    }

    if (!isActive && !reason.trim()) {
      return res.status(400).json({
        success: false,
        message: "A suspension reason is required.",
      });
    }

    const user = await User.findOne({
      _id: userId,
      role: "user",
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Member not found.",
      });
    }

    if (user.isActive === isActive) {
      return res.json({
        success: true,
        message: "Account status is already up to date.",
      });
    }

    user.isActive = isActive;
    await user.save();

    if (!isActive) {
      await Profile.updateOne(
        { user: user._id },
        {
          $set: {
            "visibility.discoverable": false,
          },
        }
      );
    }

    await AuditLog.create({
      admin: req.user._id,
      targetUser: user._id,
      action: isActive
        ? "user_activated"
        : "user_suspended",
      reason: reason.trim(),
    });

    return res.json({
      success: true,
      message: isActive
        ? "Member activated."
        : "Member suspended.",
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

 
// Admin-only operational snapshots; never expose Stripe customer identifiers.
export const getAdminOperations = async (req,res) => {
  try {
    const now = new Date();
    const [subscriptions, audit, verification] = await Promise.all([
      Subscription.aggregate([
        {$match:{provider:"stripe",providerVerifiedAt:{$type:"date"}}},
        {$group:{_id:{status:"$status",tier:"$tier"},count:{$sum:1}}}
      ]),
      AuditLog.find().sort({createdAt:-1}).limit(30).populate("admin","name").populate("targetUser","name").lean(),
      User.aggregate([{$match:{role:"user"}},{$group:{_id:{$ifNull:["$identityVerification.status","none"]},count:{$sum:1}}}])
    ]);
    const current = await Subscription.aggregate([
      {$match:{provider:"stripe",providerVerifiedAt:{$type:"date"},status:"active",currentPeriodEnd:{$gt:now},currentPeriodStart:{$lte:now}}},
      {$group:{_id:{currency:"$currency",interval:"$interval"},amountCents:{$sum:"$amountCents"},count:{$sum:1}}}
    ]);
    return res.json({success:true,subscriptions:subscriptions.map(x=>({...x._id,count:x.count})),recurring:current.map(x=>({...x._id,amountCents:x.amountCents,count:x.count})),verification:verification.map(x=>({status:x._id,count:x.count})),audit:audit.map(x=>({id:String(x._id),admin:x.admin?.name||"Former administrator",member:x.targetUser?.name||"Former member",action:x.action,reason:x.reason,createdAt:x.createdAt}))});
  } catch(error){return sendServerError(res,error);}
};

 // Aggregate registrations and completed matches, not fabricated engagement.
export const getAdminAnalytics = async (req,res) => {
  try {
    const days = req.query.days === "7" ? 7 : 30;
    const end = new Date(); end.setUTCHours(0,0,0,0); end.setUTCDate(end.getUTCDate()+1);
    const start = new Date(end); start.setUTCDate(start.getUTCDate()-days);
    const series = (field,extra={}) => [
      {$match:{...extra,[field]:{$gte:start,$lt:end}}},
      {$group:{_id:{$dateToString:{format:"%Y-%m-%d",date:"$"+field,timezone:"UTC"}},count:{$sum:1}}}
    ];
    const [registrations,matches,completed,activeTrials] = await Promise.all([
      User.aggregate(series("createdAt",{role:"user"})),
      Match.aggregate(series("matchedAt")),
      Profile.aggregate(series("onboarding.completedAt",{"onboarding.completed":true})),
      User.countDocuments({role:"user",isActive:true,"membership.plan":"plus","membership.status":"trialing","membership.trialEndsAt":{$gt:new Date()}})
    ]);
    const lookup = rows => new Map(rows.map(row=>[row._id,row.count]));
    const a=lookup(registrations),b=lookup(matches),c=lookup(completed);
    const points=Array.from({length:days},(_,i)=>{
      const date=new Date(start);date.setUTCDate(date.getUTCDate()+i);
      const day=date.toISOString().slice(0,10);
      return {day,registrations:a.get(day)||0,matches:b.get(day)||0,completed:c.get(day)||0};
    });
    res.json({success:true,days,points,activeTrials});
  }catch(error){return sendServerError(res,error);}
};

export const getMemberReports=async(req,res)=>{
 try{
  const status=["open","reviewed","dismissed"].includes(req.query.status)?req.query.status:"open";
  const page=Math.min(10000,Math.max(1,parseInt(req.query.page,10)||1));
  const filter={status};
  const [rows,total]=await Promise.all([MemberReport.find(filter).sort({createdAt:-1,_id:-1}).skip((page-1)*25).limit(25).populate("reporter","name").populate("target","name isActive").lean(),MemberReport.countDocuments(filter)]);
  return res.json({success:true,total,page,pages:Math.max(1,Math.ceil(total/25)),reports:rows});
 }catch(e){return sendServerError(res,e);}
};
export const reviewMemberReport=async(req,res)=>{
 try{
  const {status,note=""}=req.body||{};
  if(!validId(req.params.reportId)||!["reviewed","dismissed"].includes(status)||typeof note!=="string"||!note.trim()||note.length>500)return res.status(400).json({success:false,message:"A valid decision and review note are required."});
  const report=await MemberReport.findOneAndUpdate({_id:req.params.reportId,status:"open"},{$set:{status,reviewNote:note.trim(),reviewedBy:req.user._id,reviewedAt:new Date()}},{new:true,runValidators:true});
  if(!report)return res.status(409).json({success:false,message:"Report unavailable or already reviewed."});
  return res.json({success:true,message:"Report decision saved."});
 }catch(e){return sendServerError(res,e);}
};
