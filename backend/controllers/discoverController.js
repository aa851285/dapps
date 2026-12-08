import { blockedIds, isBlocked } from "../models/MemberBlock.js";

import mongoose from "mongoose";
import {premiumQuota,reserveSuperLike,releaseSuperLike,activateBoost,activeBoostUsers} from "../services/subscription/premiumUsageService.js";

import Profile from "../models/Profile.js";
import Interaction from "../models/Interaction.js";
import Match from "../models/Match.js";

import {
  getLikeQuota,
  reserveLike,
  releaseLike,
} from "../services/subscription/likeQuotaService.js";

import {
  getMembershipDetails,
} from "../services/subscription/membershipService.js";



function calculateAge(dateOfBirth) {
  if (!dateOfBirth) return null;

  const date = new Date(dateOfBirth);
  if (Number.isNaN(date.getTime())) return null;

  const today = new Date();

  let age =
    today.getUTCFullYear() -
    date.getUTCFullYear();

  const birthdayPassed =
    today.getUTCMonth() > date.getUTCMonth() ||
    (
      today.getUTCMonth() === date.getUTCMonth() &&
      today.getUTCDate() >= date.getUTCDate()
    );

  if (!birthdayPassed) age--;

  return age;
}

function genderAllowed(allowed, gender) {
  return Array.isArray(allowed) &&
    allowed.includes(gender);
}

function canDiscover(myProfile, myUser, candidate) {
  const targetUser = candidate.user;

  if (!targetUser || !targetUser.isActive) {
    return false;
  }

  if (
    process.env.REQUIRE_ID_VERIFICATION === "true" &&
    targetUser.identityVerification?.status !== "verified"
  ) {
    return false;
  }

  const myAge = calculateAge(myUser.dateOfBirth);
  const targetAge = calculateAge(
    targetUser.dateOfBirth
  );

  if (myAge === null || targetAge === null) {
    return false;
  }

  const mine = myProfile.preferences;
  const theirs = candidate.preferences;

  // My preferred age range.
  if (
    targetAge < mine.minAge ||
    targetAge > mine.maxAge
  ) {
    return false;
  }

  // Their preferred age range.
  if (
    myAge < theirs.minAge ||
    myAge > theirs.maxAge
  ) {
    return false;
  }

  // Both members' gender preferences must match.
  if (
    !genderAllowed(
      mine.showMe,
      targetUser.gender
    )
  ) {
    return false;
  }

  if (
    !genderAllowed(
      theirs.showMe,
      myUser.gender
    )
  ) {
    return false;
  }

  return true;
}

// Public-safe member card.
function memberCard(profile) {
  const user = profile.user;

  const primary =
    profile.photos.find(p => p.isPrimary) ||
    profile.photos[0] ||
    null;

  const age = calculateAge(user.dateOfBirth);

  return {
    userId: user._id.toString(),
    displayName: profile.displayName,
    idVerified: user.identityVerification?.status === "verified",
    age: profile.visibility.showAge
      ? age
      : null,
    city: profile.visibility.showCity
      ? profile.location.city
      : null,
    country: profile.location.country,
    occupation: profile.occupation,
    bio: profile.bio,
    interests: profile.interests,
    relationshipGoal: profile.relationshipGoal,
    primaryPhoto: primary?.url || null,
    photos: profile.photos.map(p => ({
      id: p._id.toString(),
      url: p.url,
      isPrimary: p.isPrimary,
    })),
  };
}

// Explainable compatibility signals; never claim to predict relationship success.
function compatibilitySignals(mine, candidate) {
  const normalize = value => String(value).trim().toLowerCase();
  const interests = new Set((mine.interests || []).map(normalize));
  const sharedInterests = [...new Set((candidate.interests || []).filter(value => interests.has(normalize(value))))];
  const sameGoal = Boolean(mine.relationshipGoal && candidate.relationshipGoal && mine.relationshipGoal !== "figuring_out" && mine.relationshipGoal === candidate.relationshipGoal);
  return { sharedInterests, sameGoal };
}

async function getMyApprovedProfile(userId) {
  return Profile.findOne({
    user: userId,
    "onboarding.completed": true,
    moderationStatus: "approved",
    "visibility.discoverable": true,
  });
}

function approvedDiscoveryQuery(excludedIds) {
  return {
    user: { $nin: excludedIds },
    "onboarding.completed": true,
    moderationStatus: "approved",
    "visibility.discoverable": true,
    "photos.0": { $exists: true },
  };
}


// ==========================================
// GET /api/discover
// Optional premium query parameters:
// ?goal=long_term
// ?interest=Travel
// ?occupation=Designer
// ==========================================

export const discoverMembers = async (req, res) => {
  try {
    const myProfile = await getMyApprovedProfile(
      req.user._id
    );

    if (!myProfile) {
      return res.status(403).json({
        success: false,
        message:
          "Your profile must be completed and approved before using Discover.",
      });
    }

    const membership = getMembershipDetails(req.user);

    const {
      goal,
      interest,
      occupation,
    } = req.query;

    const advancedRequested =
      goal !== undefined ||
      interest !== undefined ||
      occupation !== undefined;

    // Never trust the browser's plan information.
    if (
      advancedRequested &&
      !membership.features.advancedFilters
    ) {
      return res.status(403).json({
        success: false,
        code: "PREMIUM_REQUIRED",
        message:
          "Advanced filters require LastLink Plus or VIP.",
        upgradePath: "/premium",
      });
    }

    const allowedGoals = [
      "long_term",
      "short_term",
      "marriage",
      "friendship",
      "figuring_out",
    ];

    if (
      goal !== undefined &&
      (
        typeof goal !== "string" ||
        !allowedGoals.includes(goal)
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid relationship goal filter.",
      });
    }

    if (
      interest !== undefined &&
      (
        typeof interest !== "string" ||
        interest.trim().length < 1 ||
        interest.length > 40
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid interest filter.",
      });
    }

    if (
      occupation !== undefined &&
      (
        typeof occupation !== "string" ||
        occupation.trim().length < 2 ||
        occupation.length > 80
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid occupation filter.",
      });
    }

    const decisions = await Interaction.find({
      actor: req.user._id,
    }).select("target");

    const excludedIds = [
      req.user._id,
      ...decisions.map((item) => item.target),
      ...await blockedIds(req.user._id),
    ];

    const query = approvedDiscoveryQuery(
      excludedIds
    );

    // All three filters run on MongoDB.
    if (goal) {
      query.relationshipGoal = goal;
    }

    if (interest) {
      query.interests = interest.trim();
    }

    if (occupation) {
      const escaped = occupation
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      query.occupation = {
        $regex: escaped,
        $options: "i",
      };
    }

    const activeBoosts=await activeBoostUsers();
    const boostedIds=activeBoosts.map(row=>row.user);
    const boostedSet=new Set(boostedIds.map(String));
    const populate={path:"user",select:"dateOfBirth gender isActive identityVerification.status membership"};
    const [boosted,ordinary]=await Promise.all([
      Profile.find({...query,$and:[{user:{$in:boostedIds}}]}).sort({updatedAt:-1}).limit(150).populate(populate),
      Profile.find(query).sort({updatedAt:-1}).limit(150).populate(populate)
    ]);
    const profiles=[...new Map([...boosted,...ordinary].map(p=>[String(p._id),p])).values()];
    profiles.sort((a,b)=>Number(Boolean(b.user&&boostedSet.has(String(b.user._id))&&getMembershipDetails(b.user).isPremium))-Number(Boolean(a.user&&boostedSet.has(String(a.user._id))&&getMembershipDetails(a.user).isPremium)));

    // Preserve mutual age/gender compatibility.
    const eligible = profiles.filter(
      (profile) =>
        canDiscover(
          myProfile,
          req.user,
          profile
        )
    );

    return res.json({
      success: true,
      members: eligible
        .slice(0, 24)
        .map(profile => ({ ...memberCard(profile), compatibility: compatibilitySignals(myProfile, profile) })),

      membership: {
        plan: membership.plan,
        advancedFilters:
          membership.features.advancedFilters,
      },

      appliedFilters: {
        goal: goal || "",
        interest: interest || "",
        occupation: occupation || "",
      },

      batchLimit: 24,
    });

  } catch (error) {
    console.error(
      "Discover error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Unable to load members.",
    });
  }
};


// POST /api/discover/:targetId/like
// POST /api/discover/:targetId/pass

export const interactWithMember = async (req, res) => {
  let reservation = null;
  let superReservation=null;
  let interactionCreated = false;

  try {
    const { targetId } = req.params;

    const action = req.path.endsWith("/super-like")?"super_like":req.path.endsWith("/like")?"like":"pass";

    const actorId = req.user._id.toString();

    if (
      !mongoose.isValidObjectId(targetId) ||
      targetId === actorId
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid member.",
      });
    }

    const myProfile = await getMyApprovedProfile(
      req.user._id
    );

    if (!myProfile) {
      return res.status(403).json({
        success: false,
        message: "Your profile is not approved for discovery.",
      });
    }

    if (await isBlocked(req.user._id,targetId)) return res.status(404).json({success:false,message:"Member unavailable."});
    // Reject repeated decisions without charging Likes.
    const existing = await Interaction.findOne({
      actor: req.user._id,
      target: targetId,
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "You have already responded to this member.",
      });
    }

    // Check the target's eligibility.
    const target = await Profile.findOne({
      ...approvedDiscoveryQuery([req.user._id]),
      user: targetId,
    }).populate({
      path: "user",
      select: "dateOfBirth gender isActive identityVerification.status",
    });

    if (
      !target ||
      !canDiscover(myProfile, req.user, target)
    ) {
      return res.status(404).json({
        success: false,
        message: "Member is not available.",
      });
    }

    // Charge quota only for Likes, never for Passes.
    if (action === "like") {
      reservation = await reserveLike(req.user);

      if (!reservation.allowed) {
        return res.status(403).json({
          success: false,
          code: "LIKE_LIMIT_REACHED",
          message:
            "You've reached your daily Like limit. " +
            "Upgrade to Plus for unlimited Likes.",
          quota: reservation.quota,
          upgradePath: "/premium",
        });
      }
    }

    if(action==="super_like"){
      superReservation=await reserveSuperLike(req.user);
      if(!superReservation)return res.status(403).json({success:false,code:"SUPER_LIKE_LIMIT_REACHED",message:"No Super Likes remaining for your plan today.",premiumQuota:await premiumQuota(req.user)});
    }
    // Save one decision for this pair.
    try {
      await Interaction.create({
        actor: req.user._id,
        target: targetId,
        action,
      });

      interactionCreated = true;
    } catch (error) {
      if (error.code === 11000) {
        if(superReservation){await releaseSuperLike(req.user._id,superReservation);superReservation=null;}
        if (reservation?.reserved) {
          await releaseLike(
            req.user._id,
            reservation.dateKey
          );
          reservation = null;
        }

        return res.status(409).json({
          success: false,
          message: "You already responded to this member.",
        });
      }

      throw error;
    }

    if (action === "pass") {
      return res.json({
        success: true,
        matched: false,
        message: "Profile passed.",
      });
    }

    const reciprocal = await Interaction.exists({
      actor: targetId,
      target: req.user._id,
      action: { $in: ["like","super_like"] },
    });

    if (!reciprocal) {
      return res.json({
        success: true,
        matched: false,
        message: "Like sent successfully.",
        quota: await getLikeQuota(req.user),
      });
    }

    const sortedIds = [
      actorId,
      targetId,
    ].sort();

    const pairKey = sortedIds.join(":");

    const match = await Match.findOneAndUpdate(
      { pairKey },
      {
        $setOnInsert: {
          members: sortedIds,
          pairKey,
          status: "active",
          matchedAt: new Date(),
        },
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      }
    );

    return res.json({
      success: true,
      matched: match.status === "active",
      matchId: match._id.toString(),
      member: memberCard(target),
      message: match.status === "active" ? "It's a Match!" : "Like recorded.",
      quota: await getLikeQuota(req.user),
    });

  } catch (error) {
    if(superReservation&&!interactionCreated){try{await releaseSuperLike(req.user._id,superReservation);}catch(e){console.error("Super Like release failed:",e.message);}}
    // Only release an unused reservation.
    // A persisted Like still counts toward the quota.
    if (
      reservation?.reserved &&
      !interactionCreated
    ) {
      try {
        await releaseLike(
          req.user._id,
          reservation.dateKey
        );
      } catch (releaseError) {
        console.error(
          "Like quota release failed:",
          releaseError.message
        );
      }
    }

    console.error("Interaction error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to save your decision.",
    });
  }
};


// GET /api/discover/matches
export const getMyMatches = async (req, res) => {
  try {
    const matches = await Match.find({
      members: req.user._id,
      status: "active",
    })
      .sort({ matchedAt: -1 })
      .limit(100);

    const otherIds = matches.map(match =>
      match.members.find(id =>
        id.toString() !== req.user._id.toString()
      )
    );

    const profiles = await Profile.find({
      user: { $in: otherIds, $nin: await blockedIds(req.user._id) },
      "onboarding.completed": true,
      moderationStatus: "approved",
      "visibility.discoverable": true,
    }).populate({
      path: "user",
      select: "dateOfBirth gender isActive identityVerification.status",
    });

    const profileMap = new Map(
      profiles
        .filter(p => p.user?.isActive)
        .map(p => [p.user._id.toString(), p])
    );

    const results = matches
      .map(match => {
        const otherId = match.members
          .find(id =>
            id.toString() !== req.user._id.toString()
          )
          .toString();

        const profile = profileMap.get(otherId);

        if (!profile) return null;

        return {
          matchId: match._id.toString(),
          matchedAt: match.matchedAt,
          member: memberCard(profile),
        };
      })
      .filter(Boolean);

    return res.json({
      success: true,
      matches: results,
    });
  } catch (error) {
    console.error(
      "Matches error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Unable to load matches.",
    });
  }
};




// GET /api/discover/like-quota
export const getMyLikeQuota = async (req, res) => {
  try {
    const quota = await getLikeQuota(req.user);

    return res.json({
      success: true,
      quota,
    });
  } catch (error) {
    console.error("Like quota error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to load your Like allowance.",
    });
  }
};



// ==========================================
// GET /api/discover/likes-received
// ==========================================

export const getLikesReceived = async (req, res) => {
  try {
    const membership = getMembershipDetails(req.user);

    const canReveal = membership.features.seeLikes;

    // Read a bounded batch of real incoming Likes.
    // Never invent activity or member profiles.
    const incomingLikes = await Interaction.find({
      target: req.user._id,
      action: { $in: ["like","super_like"] },
    })
      .sort({ createdAt: -1 })
      .limit(200)
      .select("actor createdAt action")
      .lean();

    const actorIds = incomingLikes.map(
      (item) => item.actor
    );

    // Only expose approved, active, discoverable members.
    const profiles = await Profile.find({
      user: { $in: actorIds, $nin: await blockedIds(req.user._id) },
      "onboarding.completed": true,
      moderationStatus: "approved",
      "visibility.discoverable": true,
      "photos.0": { $exists: true },
    })
      .populate({
        path: "user",
        select: "dateOfBirth gender isActive identityVerification.status",
      });

    const profileMap = new Map(
      profiles
        .filter((profile) => profile.user?.isActive)
        .map((profile) => [
          profile.user._id.toString(),
          profile,
        ])
    );

    const eligibleLikes = incomingLikes.filter(
      (item) => profileMap.has(
        item.actor.toString()
      )
    );

    // Free members receive no identities, photos,
    // profile IDs or detailed Like timestamps.
    if (!canReveal) {
      return res.json({
        success: true,
        locked: true,
        plan: membership.plan,
        count: eligibleLikes.length,
        members: [],
        upgradePath: "/premium",
        message: "Upgrade to LAST LINK VIP for $49.99/month to see who liked your profile.",
      });
    }

    const members = eligibleLikes
      .slice(0, 50)
      .map((item) => {
        const profile = profileMap.get(
          item.actor.toString()
        );

        return {
          ...memberCard(profile),
          likedAt: item.createdAt,
          superLike:item.action==="super_like",
        };
      });

    return res.json({
      success: true,
      locked: false,
      plan: membership.plan,
      count: eligibleLikes.length,
      members,
      hasMore: eligibleLikes.length > 50,
    });

  } catch (error) {
    console.error(
      "Likes Received error:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve incoming Likes.",
    });
  }
};



export const getPremiumQuota=async(req,res)=>{try{return res.json({success:true,quota:await premiumQuota(req.user)});}catch(e){return res.status(500).json({success:false,message:"Unable to check premium allowance."});}};
export const startProfileBoost=async(req,res)=>{try{
 const profile=await getMyApprovedProfile(req.user._id);
 if(!profile||!profile.photos?.length)return res.status(403).json({success:false,message:"An approved discoverable profile with a photo is required."});
 const activated=await activateBoost(req.user);
 const quota=await premiumQuota(req.user);
 return res.status(activated?200:409).json({success:activated,quota,message:activated?"Your profile boost is active for 30 minutes.":"A boost is already active or your monthly allowance is exhausted."});
 }catch(e){console.error("Boost error:",e.message);return res.status(500).json({success:false,message:"Unable to activate boost."});}};
