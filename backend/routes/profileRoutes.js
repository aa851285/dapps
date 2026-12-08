
import express from "express";

import {
  getMyProfile,
  updateMyProfile,
  completeOnboarding,
} from "../controllers/profileController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All profile routes require authentication.
router.use(protect);

// Get current member profile.
router.get("/me", getMyProfile);

// Save or update current member profile.
router.patch("/me", updateMyProfile);

// Finish profile onboarding.
router.post("/complete", completeOnboarding);

export default router;
