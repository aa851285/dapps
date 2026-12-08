
import express from "express";
import { rateLimit } from "express-rate-limit";

import {
  register,
  login,
  logout,
  getMe,
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";

import { requirePhotoOrigin } from "../middleware/photoOrigin.js";

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many attempts. Please try again later.",
  },
});

router.post("/register", requirePhotoOrigin, authLimiter, register);
router.post("/login", requirePhotoOrigin, authLimiter, login);
router.get("/me", protect, getMe);
router.post("/logout", requirePhotoOrigin, logout);

export default router;
