
import "dotenv/config";
import mongoose from "mongoose";

import User from "../models/User.js";

const email = process.argv[2]?.trim().toLowerCase();
const confirmation = process.argv[3];

async function promoteAdmin() {
  if (!email || confirmation !== "CONFIRM_ADMIN") {
    console.error(
      "Usage: node scripts/promoteAdmin.js " +
      "email@example.com CONFIRM_ADMIN"
    );
    process.exit(1);
  }

  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing.");
  }

  await mongoose.connect(process.env.MONGO_URI);

  const user = await User.findOne({ email });

  if (!user) {
    throw new Error("Registered account not found.");
  }

  if (!user.isActive) {
    throw new Error("Cannot promote an inactive account.");
  }

  if (user.role === "admin") {
    console.log("Account is already an admin.");
    return;
  }

  user.role = "admin";
  await user.save();

  console.log("Admin role assigned successfully.");
  console.log("Account:", user.email);
}

promoteAdmin()
  .catch((error) => {
    console.error("Promotion failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
