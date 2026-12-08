
import express from "express";

import { protect } from "../middleware/authMiddleware.js";

import {
  handlePhotoUpload,
} from "../middleware/uploadMiddleware.js";

import {
  requirePhotoOrigin,
} from "../middleware/photoOrigin.js";

import {
  uploadPhoto,
  getMyPhotos,
  setPrimaryPhoto,
  removePhoto,
} from "../controllers/photoController.js";

const router = express.Router();

// Every photo endpoint requires authentication.
router.use(protect);

// Read current member photos.
router.get("/me", getMyPhotos);

// Protect state-changing photo requests.
router.use(requirePhotoOrigin);

// Upload one image.
router.post(
  "/upload",
  handlePhotoUpload,
  uploadPhoto
);

// Change the primary photo.
router.patch(
  "/:photoId/primary",
  setPrimaryPhoto
);

// Delete one photo.
router.delete(
  "/:photoId",
  removePhoto
);

export default router;
