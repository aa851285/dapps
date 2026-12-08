
import mongoose from "mongoose";

const billingEventSchema = new mongoose.Schema(
  {
    provider: {
      type: String,
      required: true,
    },

    eventId: {
      type: String,
      required: true,
    },

    eventType: {
      type: String,
      required: true,
    },

    subscription: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subscription",
      default: null,
    },

    status: {
      type: String,
      enum: ["received", "processed", "failed"],
      default: "received",
    },

    processedAt: {
      type: Date,
      default: null,
    },

    error: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

billingEventSchema.index(
  { provider: 1, eventId: 1 },
  { unique: true }
);

export default mongoose.model(
  "BillingEvent",
  billingEventSchema
);
