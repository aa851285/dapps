
import DailyUsage from "../../models/DailyUsage.js";

import {
  getMembershipDetails,
} from "./membershipService.js";

export const getUTCDateKey = () =>
  new Date().toISOString().slice(0, 10);

export async function getLikeQuota(user) {
  const membership = getMembershipDetails(user);
  const limit = membership.features.dailyLikes;
  const dateKey = getUTCDateKey();

  const usage = await DailyUsage.findOne({
    user: user._id,
    dateKey,
  }).lean();

  const used = usage?.likesUsed || 0;

  return {
    plan: membership.plan,
    dateKey,
    limit,
    used,
    remaining:
      limit === null
        ? null
        : Math.max(0, limit - used),
    unlimited: limit === null,
  };
}

export async function reserveLike(user) {
  const membership = getMembershipDetails(user);
  const limit = membership.features.dailyLikes;

  // Unlimited plans do not require quota reservation.
  if (limit === null) {
    return {
      allowed: true,
      reserved: false,
      quota: await getLikeQuota(user),
    };
  }

  const dateKey = getUTCDateKey();

  // Ensure a document exists before incrementing.
  await DailyUsage.updateOne(
    { user: user._id, dateKey },
    {
      $setOnInsert: {
        user: user._id,
        dateKey,
        likesUsed: 0,
      },
    },
    { upsert: true }
  ).catch(async (error) => {
    if (error.code !== 11000) throw error;
  });

  // Atomic conditional increment prevents
  // simultaneous likes exceeding the allowance.
  const result = await DailyUsage.findOneAndUpdate(
    {
      user: user._id,
      dateKey,
      likesUsed: { $lt: limit },
    },
    { $inc: { likesUsed: 1 } },
    { new: true }
  );

  if (!result) {
    return {
      allowed: false,
      reserved: false,
      quota: await getLikeQuota(user),
    };
  }

  return {
    allowed: true,
    reserved: true,
    dateKey,
    quota: {
      plan: membership.plan,
      dateKey,
      limit,
      used: result.likesUsed,
      remaining: Math.max(0, limit - result.likesUsed),
      unlimited: false,
    },
  };
}

export async function releaseLike(userId, dateKey) {
  if (!dateKey) return;

  await DailyUsage.updateOne(
    {
      user: userId,
      dateKey,
      likesUsed: { $gt: 0 },
    },
    {
      $inc: { likesUsed: -1 },
    }
  );
}
