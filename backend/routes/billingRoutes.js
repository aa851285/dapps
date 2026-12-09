import express from "express";
import { rateLimit } from "express-rate-limit";

import {
  protect,
} from "../middleware/authMiddleware.js";
import { requireMinimumAge } from "../middleware/ageMiddleware.js";
import { requirePhotoOrigin as requireOrigin } from "../middleware/photoOrigin.js";

import {
  getBillingConfig,
  getMyBilling,
  startCheckout,
  openPortal,
  refreshBilling,
} from "../controllers/billingController.js";

const router = express.Router();

router.use(protect);

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

router.get("/config", getBillingConfig);
router.get("/me", getMyBilling);
router.post("/checkout", requireOrigin, requireMinimumAge, limiter, startCheckout);
router.post("/portal", requireOrigin, limiter, openPortal);
router.post("/refresh", requireOrigin, limiter, refreshBilling);

export default router;
