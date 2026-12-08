
import User from "../models/User.js";

import {
  MEMBERSHIP_PLANS,
  TRIAL_HOURS,
} from "../config/membershipPlans.js";

import {
  getMembershipDetails,
} from "../services/subscription/membershipService.js";

// GET /api/subscription/plans
export const getPlans = async (req, res) => {
  return res.json({
    success: true,
    plans: Object.values(MEMBERSHIP_PLANS),
  });
};

// GET /api/subscription/me
export const getMySubscription = async (req, res) => {
  return res.json({
    success: true,
    membership: getMembershipDetails(req.user),
  });
};

// POST /api/subscription/trial/start
export const startTrial = async (req, res) => {
  try {
    const details = getMembershipDetails(req.user);

    if (!details.trialAvailable) {
      return res.status(409).json({
        success: false,
        message: "This account is not eligible for a new trial.",
      });
    }

    const startedAt = new Date();

    const endsAt = new Date(
      startedAt.getTime() +
      TRIAL_HOURS * 60 * 60 * 1000
    );

    // Atomic one-time activation. Concurrent requests
    // cannot create multiple trials.
    const updated = await User.findOneAndUpdate(
      {
        _id: req.user._id,
        isActive: true,
        "membership.plan": "free",
        "membership.status": "active",
        "membership.trialUsedAt": null,
      },
      {
        $set: {
          "membership.plan": "plus",
          "membership.status": "trialing",
          "membership.trialUsedAt": startedAt,
          "membership.trialEndsAt": endsAt,
          "membership.currentPeriodEndsAt": null,
          "membership.paymentProvider": "none",
        },
      },
      { new: true }
    );

    if (!updated) {
      return res.status(409).json({
        success: false,
        message:
          "Trial is unavailable or was already activated.",
      });
    }

    return res.status(201).json({
      success: true,
      message: `${TRIAL_HOURS}-hour Plus trial activated.`,
      membership: getMembershipDetails(updated),
    });
  } catch (error) {
    console.error("Trial activation error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to activate your trial.",
    });
  }
};
