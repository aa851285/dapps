
import express from "express";
import { rateLimit } from "express-rate-limit";

import { requireMinimumAge } from "../middleware/ageMiddleware.js";
import { protect } from "../middleware/authMiddleware.js";

import {
  getPlans,
  getMySubscription,
  startTrial,
} from "../controllers/subscriptionController.js";

const router = express.Router();

router.use(protect);

const checkOrigin = (req, res, next) => {
  const expected = process.env.FRONTEND_URL;

  if (!expected || req.get("origin") !== expected) {
    return res.status(403).json({
      success: false,
      message: "Request origin is not allowed.",
    });
  }

  next();
};

const trialLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

router.get("/plans", getPlans);
router.get("/me", getMySubscription);

router.post(
  "/trial/start",
  checkOrigin,
  requireMinimumAge,
  trialLimiter,
  startTrial
);

export default router;
