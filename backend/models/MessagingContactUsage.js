
import mongoose from "mongoose";

const messagingContactUsageSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    periodKey: {
      type: String,
      required: true,
    },

    contacts: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

messagingContactUsageSchema.index(
  { user: 1, periodKey: 1 },
  { unique: true }
);

export default mongoose.model(
  "MessagingContactUsage",
  messagingContactUsageSchema
);
