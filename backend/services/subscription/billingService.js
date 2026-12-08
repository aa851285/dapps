
import Subscription from "../../models/Subscription.js";

export function serializeSubscription(subscription) {
  return {
    id: subscription._id.toString(),
    planCode: subscription.planCode,
    tier: subscription.tier,
    status: subscription.status,
    provider: subscription.provider,
    currency: subscription.currency,
    amountCents: subscription.amountCents,
    interval: subscription.interval,

    currentPeriodStart:
      subscription.currentPeriodStart,

    currentPeriodEnd:
      subscription.currentPeriodEnd,

    cancelAtPeriodEnd:
      subscription.cancelAtPeriodEnd,

    canceledAt: subscription.canceledAt,
    endedAt: subscription.endedAt,
    createdAt: subscription.createdAt,
  };
}

export async function getMemberSubscriptions(userId) {
  const subscriptions = await Subscription.find({
    user: userId,
  })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  return subscriptions.map(serializeSubscription);
}

export function hasVerifiedPaidPeriod(subscription) {
  if (!subscription) return false;

  const end = subscription.currentPeriodEnd
    ? new Date(subscription.currentPeriodEnd).getTime()
    : 0;

  return (
    ["active", "canceled"].includes(
      subscription.status
    ) &&
    Boolean(subscription.providerVerifiedAt) &&
    subscription.provider !== "unconfigured" &&
    end > Date.now()
  );
}
