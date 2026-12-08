
import mongoose from "mongoose";

const interactionSchema = new mongoose.Schema(
  {
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    target: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    action: {
      type: String,
      enum: ["like", "pass", "super_like"],
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Each member can make one decision per target.
interactionSchema.index(
  { actor: 1, target: 1 },
  { unique: true }
);

interactionSchema.index({
  target: 1,
  actor: 1,
  action: 1,
});

export default mongoose.model(
  "Interaction",
  interactionSchema
);
