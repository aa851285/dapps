
import mongoose from "mongoose";
import sharp from "sharp";

import Profile from "../models/Profile.js";

import {
  uploadProfileImage,
  deleteProfileImage,
} from "../config/cloudinary.js";

// Return the current member's profile.
const getProfile = async (userId) => {
  return Profile.findOne({ user: userId });
};

// Keep completion percentage updated.
const updateCompletion = async (profile) => {
  profile.completionPercentage =
    profile.calculateCompletion();

  if (
    profile.onboarding.completed &&
    profile.completionPercentage < 100
  ) {
    profile.onboarding.completed = false;
    profile.onboarding.completedAt = null;
    profile.visibility.discoverable = false;
  }

  await profile.save();
};

// Normalize an image, preventing arbitrary file
// contents and stripping embedded metadata.
const processImage = async (buffer) => {
  try {
    const image = sharp(buffer, {
      limitInputPixels: 25000000,
      failOn: "error",
    });

    const metadata = await image.metadata();

    if (
      !["jpeg", "png", "webp"].includes(metadata.format) ||
      !metadata.width ||
      !metadata.height
    ) {
      throw new Error("Unsupported image format.");
    }

    if (metadata.width < 300 || metadata.height < 300) {
      throw new Error(
        "Image must be at least 300 by 300 pixels."
      );
    }

    return await image
      .rotate()
      .resize({
        width: 1600,
        height: 1600,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 85, effort: 4 })
      .toBuffer();
  } catch (error) {
    if (
      error.message.includes("at least 300") ||
      error.message.includes("Unsupported image")
    ) {
      throw error;
    }

    throw new Error(
      "The selected file is not a valid supported image."
    );
  }
};

// POST /api/photos/upload
export const uploadPhoto = async (req, res) => {
  let uploadedPublicId = null;

  try {
    const userId = req.user._id;

    let profile = await getProfile(userId);

    if (!profile) {
      profile = await Profile.findOneAndUpdate(
        { user: userId },
        { $setOnInsert: { user: userId } },
        {
          upsert: true,
          new: true,
          setDefaultsOnInsert: true,
        }
      );
    }

    if (profile.photos.length >= 6) {
      return res.status(400).json({
        success: false,
        message: "You can upload a maximum of 6 photos.",
      });
    }

    let processedBuffer;

    try {
      processedBuffer = await processImage(
        req.file.buffer
      );
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    const cloudResult = await uploadProfileImage(
      processedBuffer,
      userId.toString()
    );

    uploadedPublicId = cloudResult.public_id;

    const newPhoto = {
      url: cloudResult.secure_url,
      publicId: cloudResult.public_id,
      isPrimary: profile.photos.length === 0,
    };

    // Atomically enforce the maximum photo count.
    const updated = await Profile.findOneAndUpdate(
      {
        user: userId,
        $expr: {
          $lt: [{ $size: "$photos" }, 6],
        },
      },
      {
        $push: { photos: newPhoto },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updated) {
      await deleteProfileImage(uploadedPublicId);

      return res.status(400).json({
        success: false,
        message: "Your profile already has 6 photos.",
      });
    }

    uploadedPublicId = null;

    // Ensure the first photo becomes primary.
    if (updated.photos.length === 1) {
      updated.photos[0].isPrimary = true;
    }

    // Normalize the primary photo if necessary.
    if (
      updated.photos.length > 0 &&
      updated.photos.filter(p => p.isPrimary).length !== 1
    ) {
      updated.photos.forEach((photo, index) => {
        photo.isPrimary = index === 0;
      });
    }

    await updateCompletion(updated);

    return res.status(201).json({
      success: true,
      message: "Profile photo uploaded successfully.",
      photos: updated.photos,
      completionPercentage:
        updated.completionPercentage,
    });
  } catch (error) {
    if (uploadedPublicId) {
      try {
        await deleteProfileImage(uploadedPublicId);
      } catch (cleanupError) {
        console.error(
          "Upload cleanup failed:",
          cleanupError.message
        );
      }
    }

    console.error("Photo upload error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to upload photo.",
    });
  }
};

// GET /api/photos/me
export const getMyPhotos = async (req, res) => {
  try {
    const profile = await getProfile(req.user._id);

    return res.json({
      success: true,
      photos: profile?.photos || [],
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to load photos.",
    });
  }
};

// PATCH /api/photos/:photoId/primary
export const setPrimaryPhoto = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.photoId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid photo ID.",
      });
    }

    const profile = await getProfile(req.user._id);

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Profile not found.",
      });
    }

    const selectedPhoto = profile.photos.id(
      req.params.photoId
    );

    if (!selectedPhoto) {
      return res.status(404).json({
        success: false,
        message: "Photo not found.",
      });
    }

    profile.photos.forEach((photo) => {
      photo.isPrimary =
        photo._id.toString() === req.params.photoId;
    });

    await profile.save();

    return res.json({
      success: true,
      message: "Primary profile photo updated.",
      photos: profile.photos,
    });
  } catch (error) {
    console.error("Primary photo error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update primary photo.",
    });
  }
};

// DELETE /api/photos/:photoId
export const removePhoto = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.photoId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid photo ID.",
      });
    }

    const profile = await getProfile(req.user._id);

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Profile not found.",
      });
    }

    const photo = profile.photos.id(req.params.photoId);

    if (!photo) {
      return res.status(404).json({
        success: false,
        message: "Photo not found.",
      });
    }

    const publicId = photo.publicId;
    const wasPrimary = photo.isPrimary;

    profile.photos.pull({ _id: photo._id });

    if (wasPrimary && profile.photos.length > 0) {
      profile.photos.forEach((item, index) => {
        item.isPrimary = index === 0;
      });
    }

    await updateCompletion(profile);

    // Database reference is removed first.
    // Cloud cleanup errors are logged for retry.
    try {
      const result = await deleteProfileImage(publicId);

      if (!["ok", "not found"].includes(result.result)) {
        console.error(
          "Unexpected Cloudinary deletion response:",
          result
        );
      }
    } catch (cloudError) {
      console.error(
        "Cloudinary cleanup failed:",
        cloudError.message
      );
    }

    return res.json({
      success: true,
      message: "Profile photo removed.",
      photos: profile.photos,
      completionPercentage:
        profile.completionPercentage,
    });
  } catch (error) {
    console.error("Delete photo error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to delete photo.",
    });
  }
};
