import User from "../models/User.js";
import {
  isConfigured,
  createVerificationSession,
  getSession,
  getRestrictedStripe,
} from "../services/verification/identityService.js";
import { evaluateSession } from "../services/verification/applyDecision.js";

// Change this whenever the consent wording on the Verify page changes.
const CONSENT_VERSION = "2026-12-v2-stripe";
const MAX_ATTEMPTS = 5;

const publicState = (user) => ({
  status: user.identityVerification?.status || "none",
  reason: user.identityVerification?.reason || "",
  verifiedAt: user.identityVerification?.verifiedAt || null,
  url: user.identityVerification?.status === "pending"
    ? user.identityVerification.sessionUrl
    : null,
  required: process.env.REQUIRE_ID_VERIFICATION === "true",
});

// The result always comes from Stripe's API, never from the browser.
async function syncUser(user) {
  const sessionId = user.identityVerification?.sessionId;
  if (!sessionId) return user;

  // A verified member stays verified. Stripe limits how long the
  // date of birth stays readable, so do not re-evaluate later.
  if (user.identityVerification.status === "verified") return user;

  let session;
  let result;
  try {
    session = await getSession(sessionId);
    result = evaluateSession(session, user);
  } catch (error) {
    if (error.code !== "resource_missing") throw error;
    result = { status: "none", reason: "" }; // e.g. a test ID after going live
  }
  if (!result) return user;

  const verifiedAt = result.status === "verified"
    ? user.identityVerification.verifiedAt || new Date()
    : null;

  // Matching on sessionId stops an old session overwriting a newer one.
  return (await User.findOneAndUpdate(
    { _id: user._id, "identityVerification.sessionId": sessionId },
    {
      $set: {
        "identityVerification.status": result.status,
        "identityVerification.reason": result.reason,
        "identityVerification.verifiedAt": verifiedAt,
        ...(session?.url && { "identityVerification.sessionUrl": session.url }),
      },
    },
    { returnDocument: "after" }
  )) || user;
}

const fail = (res, error) => {
  console.error("Verification error:", error.message);
  return res.status(502).json({
    success: false,
    message: "Verification is temporarily unavailable. Please try again.",
  });
};

export const getStatus = (req, res) =>
  res.json({ success: true, verification: publicState(req.user) });

export const refreshStatus = async (req, res) => {
  try {
    const user = await syncUser(req.user);
    return res.json({ success: true, verification: publicState(user) });
  } catch (error) {
    return fail(res, error);
  }
};

export const startVerification = async (req, res) => {
  try {
    if (req.body?.consent !== true) {
      return res.status(400).json({
        success: false,
        message: "Your consent is required before verification.",
      });
    }

    if (!isConfigured()) {
      return res.status(503).json({
        success: false,
        message: "Verification is not set up yet.",
      });
    }

    const user = await syncUser(req.user);
    const current = user.identityVerification;

    if (["verified", "in_review", "pending"].includes(current?.status)) {
      return res.json({ success: true, verification: publicState(user) });
    }

    if ((current?.attempts || 0) >= MAX_ATTEMPTS) {
      return res.status(429).json({
        success: false,
        message: "Too many attempts. Please contact support.",
      });
    }

    const consent = { givenAt: new Date(), version: CONSENT_VERSION };
    const session = await createVerificationSession(user._id.toString(), consent);

    const updated = await User.findByIdAndUpdate(
      user._id,
      {
        $set: {
          "identityVerification.status": "pending",
          "identityVerification.reason": "",
          "identityVerification.sessionId": session.id,
          "identityVerification.sessionUrl": session.url,
          "identityVerification.consentAt": consent.givenAt,
          "identityVerification.consentVersion": consent.version,
        },
        $inc: { "identityVerification.attempts": 1 },
      },
      { returnDocument: "after" }
    );

    return res.status(201).json({
      success: true,
      verification: publicState(updated),
    });
  } catch (error) {
    return fail(res, error);
  }
};

// Called by Stripe with a signed, raw body.
export const webhook = async (req, res) => {
  const secret = process.env.STRIPE_IDENTITY_WEBHOOK_SECRET;
  if (!secret || !isConfigured()) {
    return res.status(503).json({ received: false });
  }

  let event;
  try {
    event = getRestrictedStripe().webhooks.constructEvent(
      req.body,
      req.get("stripe-signature"),
      secret
    );
  } catch {
    return res.status(400).json({ received: false });
  }

  try {
    if (event.type.startsWith("identity.verification_session.")) {
      const user = await User.findOne({
        "identityVerification.sessionId": event.data.object.id,
      });
      if (user) await syncUser(user);
    }

    return res.json({ received: true });
  } catch (error) {
    console.error("Verification webhook error:", error.message);
    return res.status(500).json({ received: false });
  }
};
