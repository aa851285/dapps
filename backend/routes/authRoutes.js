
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

import {forgotPassword,resetPassword} from "../controllers/passwordController.js";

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

const recoveryLimiter=rateLimit({windowMs:15*60*1000,limit:8,standardHeaders:"draft-8",legacyHeaders:false,message:{success:false,message:"Too many recovery attempts. Try again later."}});
router.post("/forgot-password",requirePhotoOrigin,recoveryLimiter,forgotPassword);
router.post("/reset-password",requirePhotoOrigin,recoveryLimiter,resetPassword);

router.post("/register", requirePhotoOrigin, authLimiter, register);
router.post("/login", requirePhotoOrigin, authLimiter, login);
router.get("/me", protect, getMe);
router.post("/logout", requirePhotoOrigin, logout);

export default router;
