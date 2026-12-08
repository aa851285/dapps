import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 60,
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },

  password: {
    type: String,
    required: true,
    select: false,
  },

  dateOfBirth: {
    type: Date,
    required: true,
  },

  gender: {
    type: String,
    enum: ["man", "woman", "nonbinary", "other"],
    required: true,
  },

  interestedIn: {
    type: [String],
    enum: ["man", "woman", "nonbinary", "other"],
    default: [],
  },

  role: {
    type: String,
    enum: ["user", "admin"],
    default: "user",
  },


  membership: {
    plan: {
      type: String,
      enum: ["free", "plus", "vip"],
      default: "free",
    },

    status: {
      type: String,
      enum: [
        "active",
        "trialing",
        "expired",
        "canceled",
        "past_due",
      ],
      default: "active",
    },

    trialUsedAt: {
      type: Date,
      default: null,
    },

    trialEndsAt: {
      type: Date,
      default: null,
    },

    currentPeriodEndsAt: {
      type: Date,
      default: null,
    },

    paymentProvider: {
      type: String,
      enum: ["none", "stripe"],
      default: "none",
    },
  },


  stripeCustomerId: { type: String, index: true },

  identityVerification: {
    status: {
      type: String,
      enum: ["none", "pending", "in_review", "verified", "declined"],
      default: "none",
    },
    reason: { type: String, default: "" },
    sessionId: { type: String, index: true },
    sessionUrl: { type: String },
    attempts: { type: Number, default: 0 },
    consentAt: { type: Date, default: null },
    consentVersion: { type: String, default: "" },
    verifiedAt: { type: Date, default: null },
  },

  resetTokenHash: {type:String,select:false,index:true},
  resetTokenExpiresAt: {type:Date,select:false},
  resetRequestedAt: {type:Date,select:false},
  sessionVersion: {type:Number,default:0},

  emailVerified: {
    type: Boolean,
    default: false,
  },

  isActive: {
    type: Boolean,
    default: true,
  },

  lastLoginAt: {
    type: Date,
    default: null,
  },
}, {
  timestamps: true,
});

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  this.password = await bcrypt.hash(
    this.password,
    12
  );
});

userSchema.methods.comparePassword =
  async function (candidatePassword) {
    return bcrypt.compare(
      candidatePassword,
      this.password
    );
  };

const User = mongoose.model("User", userSchema);

export default User;