
import express from "express";

import {
  discoverMembers,
  getPremiumQuota,
  startProfileBoost,
  interactWithMember,
  getMyMatches,
  getMyLikeQuota,
getLikesReceived,
} from "../controllers/discoverController.js";

import { protect } from "../middleware/authMiddleware.js";
import { requireAge21 } from "../middleware/ageMiddleware.js";
import { requireVerified } from "../middleware/verifiedMiddleware.js";

const router = express.Router();

router.use(protect);
router.use(requireAge21);
router.use(requireVerified);

// Same-origin check for like and pass actions.
const checkOrigin = (req, res, next) => {
  if (!process.env.FRONTEND_URL || req.get("origin") !== process.env.FRONTEND_URL) {
    return res.status(403).json({
      success: false,
      message: "Request origin not allowed.",
    });
  }

  next();
};

router.get("/", discoverMembers);
router.get("/matches", getMyMatches);
router.get("/premium-quota",getPremiumQuota);
router.post("/boost",checkOrigin,startProfileBoost);
router.post("/:targetId/super-like",checkOrigin,interactWithMember);


router.get("/like-quota", getMyLikeQuota);

router.get("/likes-received", getLikesReceived);


router.post(
  "/:targetId/like",
  checkOrigin,
  interactWithMember
);

router.post(
  "/:targetId/pass",
  checkOrigin,
  interactWithMember
);

export default router;
