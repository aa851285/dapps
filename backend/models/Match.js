
import mongoose from "mongoose";

const matchSchema = new mongoose.Schema(
  {
    members: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
      ],
      required: true,
      validate: {
        validator: (value) =>
          value.length === 2 &&
          value[0].toString() !== value[1].toString(),
        message: "A match must have two different members.",
      },
    },

    pairKey: {
      type: String,
      unique: true,
      required: true,
      immutable: true,
    },

    status: {
      type: String,
      enum: ["active", "unmatched"],
      default: "active",
    },

    matchedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

matchSchema.index({ members: 1, status: 1 });

export default mongoose.model("Match", matchSchema);
