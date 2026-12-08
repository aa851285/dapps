import Stripe from "stripe";

import User from "../../models/User.js";
import Subscription from "../../models/Subscription.js";
import { BILLING_PLANS } from "../../config/billingPlans.js";

const PRICE_ENV = {
  plus_monthly: "STRIPE_PRICE_PLUS_MONTHLY",
  vip_monthly: "STRIPE_PRICE_VIP_MONTHLY",
};

// A member with one of these must use "Manage billing", not buy again.
const OPEN_STATUSES = ["active", "trialing", "past_due", "unpaid", "paused"];

const STATUS_MAP = {
  active: "active",
  trialing: "trialing",
  past_due: "past_due",
  unpaid: "past_due",
  paused: "past_due",
  canceled: "canceled",
  incomplete: "incomplete",
  incomplete_expired: "expired",
};

let client;
export const getStripe = () =>
  (client ||= new Stripe(process.env.STRIPE_SECRET_KEY));

export const priceIdFor = (planCode) =>
  Object.hasOwn(PRICE_ENV, planCode) ? process.env[PRICE_ENV[planCode]] : undefined;

const planCodeFor = (priceId) =>
  Object.keys(PRICE_ENV).find((code) => priceIdFor(code) === priceId);

export const isStripeReady = () =>
  Boolean(
    process.env.STRIPE_SECRET_KEY &&
    process.env.STRIPE_WEBHOOK_SECRET &&
    process.env.APP_URL &&
    Object.keys(PRICE_ENV).every(priceIdFor)
  );

// Run tasks for one member one at a time (single server process).
const queues = new Map();
export function withLock(key, task) {
  const run = (queues.get(key) || Promise.resolve()).then(task, task);
  const tail = run.catch(() => {}).finally(() => {
    if (queues.get(key) === tail) queues.delete(key);
  });
  queues.set(key, tail);
  return run;
}

async function ensureCustomer(user) {
  const stripe = getStripe();

  if (user.stripeCustomerId) {
    try {
      const existing = await stripe.customers.retrieve(user.stripeCustomerId);
      if (!existing.deleted) return existing.id;
    } catch (error) {
      // For example, a test-mode ID after switching to live keys.
      if (error.code !== "resource_missing") throw error;
    }
  }

  const customer = await stripe.customers.create({
    email: user.email,
    metadata: { userId: user._id.toString() },
  });
  await User.updateOne({ _id: user._id }, { $set: { stripeCustomerId: customer.id } });
  return customer.id;
}

const listSubscriptions = async (customerId) =>
  (await getStripe().subscriptions.list({
    customer: customerId,
    status: "all",
    limit: 100,
  })).data;

export class BillingError extends Error {}

export function createCheckoutUrl(userId, planCode) {
  return withLock(userId.toString(), async () => {
    const stripe = getStripe();
    const user = await User.findById(userId);
    const plan = BILLING_PLANS[planCode];
    const priceId = priceIdFor(planCode);

    // Never charge an amount that differs from the one shown on the site.
    const price = await stripe.prices.retrieve(priceId);
    if (
      price.unit_amount !== plan.priceCents ||
      price.currency !== "usd" ||
      price.recurring?.interval !== plan.interval ||
      price.recurring?.interval_count !== plan.intervalCount
    ) {
      throw new Error(`Stripe price for ${planCode} does not match billingPlans.js`);
    }

    const customerId = await ensureCustomer(user);

    const subscriptions = await listSubscriptions(customerId);
    if (subscriptions.some((s) => OPEN_STATUSES.includes(s.status))) {
      throw new BillingError("You already have a subscription. Use Manage billing.");
    }

    // Close older checkout tabs so a member cannot pay twice.
    const open = await stripe.checkout.sessions.list({
      customer: customerId,
      status: "open",
    });
    for (const session of open.data) {
      await stripe.checkout.sessions.expire(session.id);
    }

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: customerId,
      line_items: [{ price: priceId, quantity: 1 }],
      client_reference_id: user._id.toString(),
      success_url: `${process.env.APP_URL}/billing?checkout=success`,
      cancel_url: `${process.env.APP_URL}/premium`,
    });
    return session.url;
  });
}

export async function createPortalUrl(user) {
  const session = await getStripe().billingPortal.sessions.create({
    customer: user.stripeCustomerId,
    return_url: `${process.env.APP_URL}/billing`,
  });
  return session.url;
}

const toDate = (seconds) => (seconds ? new Date(seconds * 1000) : null);

// Read the current truth from Stripe and copy it to our database.
// Safe to run repeatedly and for events arriving out of order.
export function syncCustomer(customerId) {
  return withLock(`sync:${customerId}`, async () => {
    const user = await User.findOne({ stripeCustomerId: customerId });
    if (!user) return null;

    let paid = null;
    let pastDue = null;

    for (const sub of await listSubscriptions(customerId)) {
      const item = sub.items.data[0];
      const planCode = planCodeFor(item?.price?.id);
      if (!planCode) continue; // Not a LastLink plan.

      const plan = BILLING_PLANS[planCode];
      const status = STATUS_MAP[sub.status] || "incomplete";
      const periodEnd = toDate(item.current_period_end);

      await Subscription.findOneAndUpdate(
        { provider: "stripe", providerSubscriptionId: sub.id },
        {
          $set: {
            user: user._id,
            planCode,
            tier: plan.tier,
            status,
            providerCustomerId: customerId,
            amountCents: item.price.unit_amount,
            currency: item.price.currency,
            interval: plan.interval,
            currentPeriodStart: toDate(item.current_period_start),
            currentPeriodEnd: periodEnd,
            cancelAtPeriodEnd: Boolean(sub.cancel_at_period_end || sub.cancel_at),
            canceledAt: toDate(sub.canceled_at),
            endedAt: toDate(sub.ended_at),
            providerVerifiedAt: new Date(),
          },
        },
        { upsert: true, runValidators: true }
      );

      const entry = { tier: plan.tier, periodEnd };
      if (["active", "trialing"].includes(status)) {
        if (!paid || plan.tier === "vip") paid = entry;
      } else if (status === "past_due") {
        pastDue = entry;
      }
    }

    const current = paid || pastDue;

    if (current) {
      await User.updateOne(
        { _id: user._id },
        {
          $set: {
            "membership.plan": current.tier,
            // past_due gives no premium access until payment succeeds.
            "membership.status": paid ? "active" : "past_due",
            "membership.currentPeriodEndsAt": current.periodEnd,
            "membership.paymentProvider": "stripe",
          },
        }
      );
    } else {
      // Only downgrade plans that Stripe granted, never a free trial.
      await User.updateOne(
        { _id: user._id, "membership.paymentProvider": "stripe" },
        {
          $set: {
            "membership.plan": "free",
            "membership.status": "active",
            "membership.currentPeriodEndsAt": null,
            "membership.paymentProvider": "none",
          },
        }
      );
    }

    return User.findById(user._id);
  });
}
