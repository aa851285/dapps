import {
  MEMBERSHIP_PLANS,
  TRIAL_HOURS,
} from "../../config/membershipPlans.js";

const validDate = value => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date : null;
};

export function getMembershipDetails(user) {
  const membership = user.membership || {};

  const now = Date.now();

  const trialEndsAt = validDate(membership.trialEndsAt);
  const periodEndsAt = validDate(membership.currentPeriodEndsAt);

  const trialActive =
    membership.status === "trialing" &&
    membership.plan === "plus" &&
    trialEndsAt !== null &&
    trialEndsAt.getTime() > now;

  // Paid access needs an active verified billing period.
  // The payment webhook will maintain this state later.
  const paidActive = ["plus", "vip"].includes(membership.plan) &&
    membership.status === "active" &&
    membership.paymentProvider === "stripe" &&
    periodEndsAt !== null &&
    periodEndsAt.getTime() > now;

  const effectivePlan =
    trialActive || paidActive ?
    membership.plan :
    "free";

  const plan = MEMBERSHIP_PLANS[effectivePlan];

  const trialAvailable = !membership.trialUsedAt &&
    !trialActive &&
    !paidActive &&
    effectivePlan === "free" && ["free", undefined, null].includes(
      membership.plan
    );

  return {
    plan: effectivePlan,
    planName: plan.name,

    isPremium: effectivePlan !== "free",
    isTrial: trialActive,

    trialAvailable,
    trialHours: TRIAL_HOURS,

    trialEndsAt: trialEndsAt?.toISOString() || null,

    currentPeriodEndsAt: periodEndsAt?.toISOString() || null,

    trialRemainingSeconds: trialActive ?
      Math.max(
        0,
        Math.ceil(
          (trialEndsAt.getTime() - now) / 1000
        )
      ) :
      0,

    features: {
      dailyLikes: plan.dailyLikes,
      dailySuperLikes: plan.dailySuperLikes,
      dailyAI: plan.dailyAI,
      seeLikes: plan.seeLikes,
      advancedFilters: plan.advancedFilters,
      readReceipts: plan.readReceipts,
      priorityDiscovery: plan.priorityDiscovery,
      monthlyBoosts: plan.monthlyBoosts,
      messaging: plan.messaging,
      maxMessagingContacts: plan.maxMessagingContacts,
      canRegister: plan.canRegister,
      canCreateProfile: plan.canCreateProfile,
      canBrowseProfiles: plan.canBrowseProfiles,
      canLikeProfiles: plan.canLikeProfiles,
      canMatch: plan.canMatch,
    },
  };
}

export function hasMembershipFeature(user, feature) {
  const membership = getMembershipDetails(user);

  const value = membership.features[feature];

  if (typeof value === "boolean") {

    return value;
  }

  return false;
}