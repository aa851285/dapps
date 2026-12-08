
import Subscription from "../../models/Subscription.js";

import MessagingContactUsage from "../../models/MessagingContactUsage.js";

export async function getMessagingEntitlement(user) {
  const now = new Date();
  const membership = user.membership || {};

  const trialEnds = membership.trialEndsAt
    ? new Date(membership.trialEndsAt)
    : null;

  const trialStarted = membership.trialUsedAt
    ? new Date(membership.trialUsedAt)
    : null;

  // A trial provides Plus-level messaging access.
  if (
    membership.plan === "plus" &&
    membership.status === "trialing" &&
    trialStarted &&
    trialEnds &&
    trialEnds > now
  ) {
    return {
      tier: "plus",
      allowed: true,
      limit: 5,
      periodKey: `trial:${trialStarted.toISOString()}`,
    };
  }

  // Never rely only on user.membership.plan
  // when granting paid messaging.
  const subscription = await Subscription.findOne({
    user: user._id,
    provider: "stripe",
    providerVerifiedAt: { $ne: null },
    providerSubscriptionId: { $type: "string" },
    status: { $in: ["active", "canceled"] },
    currentPeriodEnd: { $gt: now },
    currentPeriodStart: { $lte: now },
  }).sort({ currentPeriodEnd: -1 });

  if (subscription) {
    const tier = subscription.tier;

    return {
      tier,
      allowed: true,
      limit: tier === "vip" ? null : 5,

      periodKey:
        `${subscription._id}:` +
        subscription.currentPeriodStart.toISOString(),
    };
  }

  return {
    tier: "free",
    allowed: false,
    limit: 0,
    periodKey: null,
  };
}

export async function getMessagingUsage(user) {
  const entitlement =
    await getMessagingEntitlement(user);

  if (!entitlement.allowed) {
    return {
      ...entitlement,
      used: 0,
      remaining: 0,
    };
  }

  if (entitlement.limit === null) {
    return {
      ...entitlement,
      used: null,
      remaining: null,
    };
  }

  const usage = await MessagingContactUsage.findOne({
    user: user._id,
    periodKey: entitlement.periodKey,
  });

  const used = usage?.contacts.length || 0;

  return {
    ...entitlement,
    used,
    remaining: Math.max(0, entitlement.limit - used),
  };
}

export async function authorizeMessagingContact(
  user,
  targetUserId
) {
  const entitlement =
    await getMessagingEntitlement(user);

  if (!entitlement.allowed) {
    return {
      allowed: false,
      code: "MESSAGING_SUBSCRIPTION_REQUIRED",
      message:
        "Upgrade to Plus or VIP to send messages.",
    };
  }

  if (entitlement.limit === null) {
    return {
      allowed: true,
      tier: "vip",
      remaining: null,
    };
  }

  const filter = {
    user: user._id,
    periodKey: entitlement.periodKey,
  };

  // Create the contact-tracking document once.
  try {
    await MessagingContactUsage.updateOne(
      filter,
      {
        $setOnInsert: {
          user: user._id,
          periodKey: entitlement.periodKey,
          contacts: [],
        },
      },
      { upsert: true }
    );
  } catch (error) {
    if (error.code !== 11000) throw error;
  }

  // Atomic MongoDB update:
  // Existing contacts are allowed.
  // New contacts only when fewer than 5 exist.
  const updated =
    await MessagingContactUsage.findOneAndUpdate(
      {
        ...filter,
        $or: [
          { contacts: targetUserId },
          {
            $expr: {
              $lt: [
                { $size: "$contacts" },
                entitlement.limit,
              ],
            },
          },
        ],
      },
      {
        $addToSet: {
          contacts: targetUserId,
        },
      },
      { new: true }
    );

  if (!updated) {
    return {
      allowed: false,
      code: "MESSAGE_CONTACT_LIMIT_REACHED",
      message:
        "You've contacted 5 profiles this period. " +
        "Upgrade to VIP for unlimited contacts.",
      remaining: 0,
    };
  }

  return {
    allowed: true,
    tier: entitlement.tier,
    used: updated.contacts.length,
    remaining: Math.max(
      0,
      entitlement.limit - updated.contacts.length
    ),
  };
}
