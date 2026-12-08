
import {
  getMembershipDetails,
  hasMembershipFeature,
} from "../services/subscription/membershipService.js";

export const requirePremiumFeature =
  (feature) => (req, res, next) => {
    const membership = getMembershipDetails(req.user);

    if (!hasMembershipFeature(req.user, feature)) {
      return res.status(403).json({
        success: false,
        code: "PREMIUM_REQUIRED",
        message:
          "Upgrade your membership to unlock this feature.",
        feature,
        currentPlan: membership.plan,
        upgradePath: "/premium",
      });
    }

    next();
  };
