
import mongoose from "mongoose";

const dailyUsageSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    dateKey: {
      type: String,
      required: true,
    },

    likesUsed: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

dailyUsageSchema.index(
  { user: 1, dateKey: 1 },
  { unique: true }
);

export default mongoose.model(
  "DailyUsage",
  dailyUsageSchema
);
