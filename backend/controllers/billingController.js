import {
  getPublicBillingPlans,
  BILLING_CURRENCY,
} from "../config/billingPlans.js";

import BillingEvent from "../models/BillingEvent.js";

import {
  getMemberSubscriptions,
} from "../services/subscription/billingService.js";

import {
  getMembershipDetails,
} from "../services/subscription/membershipService.js";

import {
  BillingError,
  createCheckoutUrl,
  createPortalUrl,
  getStripe,
  isStripeReady,
  priceIdFor,
  syncCustomer,
} from "../services/subscription/stripeService.js";

const HANDLED_EVENTS = [
  "checkout.session.completed",
  "customer.subscription.created",
  "customer.subscription.updated",
  "customer.subscription.deleted",
  "customer.subscription.paused",
  "customer.subscription.resumed",
  "invoice.paid",
  "invoice.payment_failed",
];

const fail = (res, error, message) => {
  console.error("Billing error:", error.message);
  return res.status(500).json({ success: false, message });
};

const notReady = (res) =>
  res.status(503).json({ success: false, message: "Payments are not enabled yet." });

// GET /api/billing/config
export const getBillingConfig = async (req, res) => {
  const ready = isStripeReady();

  return res.json({
    success: true,
    currency: BILLING_CURRENCY,
    providerReady: ready,
    checkoutAvailable: ready,
    plans: getPublicBillingPlans().map((plan) => ({
      ...plan,
      checkoutAvailable: ready && Boolean(priceIdFor(plan.code)),
    })),
  });
};

const billingState = async (user) => {
  const subscriptions = await getMemberSubscriptions(user._id);
  const ready = isStripeReady();

  return {
    success: true,
    membership: getMembershipDetails(user),
    subscriptions,
    checkoutAvailable: ready,
    cancellationAvailable: ready && Boolean(user.stripeCustomerId),
    hasSubscription: subscriptions.some((s) =>
      ["active", "trialing", "past_due"].includes(s.status)
    ),
  };
};

// GET /api/billing/me
export const getMyBilling = async (req, res) => {
  try {
    return res.json(await billingState(req.user));
  } catch (error) {
    return fail(res, error, "Unable to load billing information.");
  }
};

// POST /api/billing/checkout
export const startCheckout = async (req, res) => {
  try {
    if (!isStripeReady()) return notReady(res);

    const planCode = req.body?.planCode;
    if (typeof planCode !== "string" || !priceIdFor(planCode)) {
      return res.status(400).json({ success: false, message: "Invalid plan." });
    }

    return res.json({
      success: true,
      url: await createCheckoutUrl(req.user._id, planCode),
    });
  } catch (error) {
    if (error instanceof BillingError) {
      return res.status(409).json({ success: false, message: error.message });
    }
    return fail(res, error, "Unable to start checkout.");
  }
};

// POST /api/billing/portal
export const openPortal = async (req, res) => {
  try {
    if (!isStripeReady()) return notReady(res);

    if (!req.user.stripeCustomerId) {
      return res.status(404).json({ success: false, message: "No billing account yet." });
    }

    return res.json({ success: true, url: await createPortalUrl(req.user) });
  } catch (error) {
    return fail(res, error, "Unable to open billing management.");
  }
};

// POST /api/billing/refresh (used when returning from checkout)
export const refreshBilling = async (req, res) => {
  try {
    const user = isStripeReady() && req.user.stripeCustomerId
      ? await syncCustomer(req.user.stripeCustomerId)
      : req.user;
    return res.json(await billingState(user || req.user));
  } catch (error) {
    return fail(res, error, "Unable to refresh billing.");
  }
};

// POST /api/billing/webhook (raw body, signed by Stripe)
export const stripeWebhook = async (req, res) => {
  if (!isStripeReady()) return notReady(res);

  let event;
  try {
    event = getStripe().webhooks.constructEvent(
      req.body,
      req.get("stripe-signature"),
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch {
    return res.status(400).json({ success: false, message: "Invalid signature." });
  }

  try {
    const customer = event.data.object.customer;

    if (HANDLED_EVENTS.includes(event.type) && typeof customer === "string") {
      await syncCustomer(customer);
      await BillingEvent.updateOne(
        { provider: "stripe", eventId: event.id },
        {
          $set: {
            eventType: event.type,
            status: "processed",
            processedAt: new Date(),
          },
        },
        { upsert: true }
      );
    }

    return res.json({ received: true });
  } catch (error) {
    // A 500 response makes Stripe retry later.
    return fail(res, error, "Webhook processing failed.");
  }
};
