
import express from "express";
import { rateLimit } from "express-rate-limit";

import { protect } from "../middleware/authMiddleware.js";
import { requireAdmin } from "../middleware/adminMiddleware.js";

import {
  adminMe,
  getAdminStats,
  getAdminOperations,
  getAdminAnalytics,
  getMemberReports,
  reviewMemberReport,
  getMembers,
  getPendingProfiles,
  reviewProfile,
  updateMemberStatus,
} from "../controllers/adminController.js";

const router = express.Router();

router.use(protect);
router.use(requireAdmin);

const requireOrigin = (req, res, next) => {
  if (
    !process.env.FRONTEND_URL ||
    req.get("origin") !== process.env.FRONTEND_URL
  ) {
    return res.status(403).json({
      success: false,
      message: "Origin is not allowed.",
    });
  }

  next();
};

const adminWriteLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

router.get("/me", adminMe);
router.get("/stats", getAdminStats);
router.get("/operations", getAdminOperations);
router.get("/analytics", getAdminAnalytics);
router.get("/reports", getMemberReports);
router.patch("/reports/:reportId", requireOrigin, adminWriteLimiter, reviewMemberReport);
router.get("/members", getMembers);
router.get("/profiles/pending", getPendingProfiles);

router.patch(
  "/profiles/:profileId/review",
  requireOrigin,
  adminWriteLimiter,
  reviewProfile
);

router.patch(
  "/members/:userId/status",
  requireOrigin,
  adminWriteLimiter,
  updateMemberStatus
);

export default router;
