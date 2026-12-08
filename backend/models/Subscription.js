
import mongoose from "mongoose";

const subscriptionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    planCode: {
      type: String,
      enum: [
        "plus_monthly",
        "plus_yearly",
        "vip_monthly",
        "vip_yearly",
      ],
      required: true,
    },

    tier: {
      type: String,
      enum: ["plus", "vip"],
      required: true,
    },

    status: {
      type: String,
      enum: [
        "pending",
        "trialing",
        "active",
        "past_due",
        "canceled",
        "expired",
        "incomplete",
      ],
      default: "pending",
    },

    provider: {
      type: String,
      enum: [
        "unconfigured",
        "stripe",
        "other",
      ],
      default: "unconfigured",
    },

    providerCustomerId: {
      type: String,
      default: null,
    },

    providerSubscriptionId: {
      type: String,
      default: null,
    },

    currency: {
      type: String,
      uppercase: true,
      default: "USD",
    },

    amountCents: {
      type: Number,
      min: 0,
      required: true,
    },

    interval: {
      type: String,
      enum: ["month", "year"],
      required: true,
    },

    currentPeriodStart: {
      type: Date,
      default: null,
    },

    currentPeriodEnd: {
      type: Date,
      default: null,
    },

    cancelAtPeriodEnd: {
      type: Boolean,
      default: false,
    },

    canceledAt: {
      type: Date,
      default: null,
    },

    endedAt: {
      type: Date,
      default: null,
    },

    // Only server-verified provider events can
    // establish a paid subscription.
    providerVerifiedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

subscriptionSchema.index({
  user: 1,
  createdAt: -1,
});

subscriptionSchema.index(
  {
    provider: 1,
    providerSubscriptionId: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      providerSubscriptionId: { $type: "string" },
    },
  }
);

export default mongoose.model(
  "Subscription",
  subscriptionSchema
);
