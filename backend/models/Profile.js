import { MINIMUM_AGE } from "../utils/memberAge.js";
import mongoose from "mongoose";

const {
  Schema
} = mongoose;

const photoSchema = new Schema({
  url: {
    type: String,
    required: true,
  },

  publicId: {
    type: String,
    required: true,
  },

  isPrimary: {
    type: Boolean,
    default: false,
  },
}, {
  _id: true
});

const profileSchema = new Schema({
  // Connected registered member
  user: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true,
    index: true,
  },

  // Profile identity
  displayName: {
    type: String,
    trim: true,
    maxlength: 60,
    default: "",
  },

  bio: {
    type: String,
    trim: true,
    maxlength: 1000,
    default: "",
  },

  // Location
  location: {
    country: {
      type: String,
      trim: true,
      default: "",
    },

    state: {
      type: String,
      trim: true,
      default: "",
    },

    city: {
      type: String,
      trim: true,
      default: "",
    },
  },

  // Personal details
  occupation: {
    type: String,
    trim: true,
    maxlength: 100,
    default: "",
  },

  education: {
    type: String,
    trim: true,
    maxlength: 100,
    default: "",
  },

  heightCm: {
    type: Number,
    min: 90,
    max: 250,
    default: null,
  },

  // Relationship goals
  relationshipGoal: {
    type: String,
    enum: [
      "",
      "long_term",
      "short_term",
      "marriage",
      "friendship",
      "figuring_out",
    ],
    default: "",
  },

  // Interests and hobbies
  interests: {
    type: [String],
    default: [],
    validate: {
      validator: (value) =>
        value.length <= 15 &&
        value.every(
          (item) =>
          typeof item === "string" &&
          item.length >= 1 &&
          item.length <= 40
        ),
      message: "Choose up to 15 valid interests.",
    },
  },

  // Dating discovery preferences
  preferences: {

    minAge: {
      type: Number,
      min: MINIMUM_AGE,
      max: 100,
      default: MINIMUM_AGE,
    },

    maxAge: {
      type: Number,
      min: MINIMUM_AGE,
      max: 100,
      default: 50,
    },

    maxDistanceKm: {
      type: Number,
      min: 1,
      max: 805,
      default: 161,
    },


    showMe: {
      type: [String],
      enum: [
        "man",
        "woman",
        "nonbinary",
        "other",
      ],
      default: [],
    },
  },

  // Profile photos
  photos: {
    type: [photoSchema],
    default: [],
    validate: {
      validator: (photos) => photos.length <= 6,
      message: "Maximum 6 profile photos allowed.",
    },
  },

  // Visibility
  visibility: {
    showAge: {
      type: Boolean,
      default: true,
    },

    showCity: {
      type: Boolean,
      default: true,
    },

    discoverable: {
      type: Boolean,
      default: false,
    },
  },

  // Onboarding system
  onboarding: {
    currentStep: {
      type: Number,
      min: 1,
      max: 5,
      default: 1,
    },

    completed: {
      type: Boolean,
      default: false,
    },

    completedAt: {
      type: Date,
      default: null,
    },
  },

  // Profile completion
  completionPercentage: {
    type: Number,
    min: 0,
    max: 100,
    default: 0,
  },

  // Moderation
  moderationStatus: {
    type: String,
    enum: [
      "pending",
      "approved",
      "rejected",
      "suspended",
    ],
    default: "pending",
  },

  // Activity
  lastActiveAt: {
    type: Date,
    default: null,
  },
}, {
  timestamps: true,
});

// Normalize preferences saved under the previous minimum before validating.
profileSchema.pre("validate", function () {
  this.preferences.minAge = Math.max(MINIMUM_AGE, this.preferences.minAge);
  this.preferences.maxAge = Math.max(MINIMUM_AGE, this.preferences.maxAge);

  if (
    this.preferences.minAge >
    this.preferences.maxAge
  ) {
    this.invalidate(
      "preferences.maxAge",
      "Maximum age must be greater than or equal to minimum age."
    );
  }
});

// Calculate profile completion
profileSchema.methods.calculateCompletion = function () {
  const checks = [
    Boolean(this.displayName?.trim()),
    Boolean(this.bio?.trim()),
    Boolean(this.location?.country?.trim()),
    Boolean(this.location?.city?.trim()),
    Boolean(this.occupation?.trim()),
    Boolean(this.relationshipGoal),
    this.interests.length >= 3,
    this.photos.length >= 1,
    this.preferences.showMe.length >= 1,
    Boolean(this.education?.trim()),
  ];

  const completed = checks.filter(Boolean).length;

  return Math.round((completed / checks.length) * 100);
};

profileSchema.index({
  "location.country": 1,
  "location.city": 1,
});

profileSchema.index({
  "onboarding.completed": 1,
  moderationStatus: 1,
  "visibility.discoverable": 1,
});

const Profile = mongoose.model(
  "Profile",
  profileSchema
);

export default Profile;