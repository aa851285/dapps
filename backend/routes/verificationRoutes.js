import express from "express";
import { rateLimit } from "express-rate-limit";

import { protect } from "../middleware/authMiddleware.js";
import { requireMinimumAge } from "../middleware/ageMiddleware.js";
import { requirePhotoOrigin as requireOrigin } from "../middleware/photoOrigin.js";
import {
  getStatus,
  refreshStatus,
  startVerification,
} from "../controllers/verificationController.js";

const router = express.Router();

router.use(protect);
router.use(requireMinimumAge);

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

router.get("/me", getStatus);
router.post("/start", requireOrigin, limiter, startVerification);
router.post("/refresh", requireOrigin, limiter, refreshStatus);

export default router;
