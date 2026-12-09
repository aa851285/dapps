
import express from "express";
import { rateLimit } from "express-rate-limit";

import { protect } from "../middleware/authMiddleware.js";
import { requireMinimumAge } from "../middleware/ageMiddleware.js";
import { requireVerified } from "../middleware/verifiedMiddleware.js";

import {
  getConversations,
  getMessages,
  sendMessage,
  markMessagesRead,
  getMyMessagingAllowance,
} from "../controllers/messageController.js";

const router = express.Router();

router.use(protect);
router.use(requireMinimumAge);
router.use(requireVerified);

// Require requests from the LastLink website
// for state-changing operations.
const checkOrigin = (req, res, next) => {
  if (
    !process.env.FRONTEND_URL ||
    req.get("origin") !== process.env.FRONTEND_URL
  ) {
    return res.status(403).json({
      success: false,
      message: "Request origin is not allowed.",
    });
  }

  next();
};

const messageLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});



router.get("/allowance", getMyMessagingAllowance);


router.get("/conversations", getConversations);
router.get("/:matchId", getMessages);

router.post(
  "/:matchId",
  checkOrigin,
  messageLimiter,
  sendMessage
);

router.patch(
  "/:matchId/read",
  checkOrigin,
  markMessagesRead
);

export default router;
