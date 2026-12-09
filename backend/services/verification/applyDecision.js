import { MINIMUM_AGE } from "../../utils/memberAge.js";

const pad = (n) => String(n).padStart(2, "0");

function ageOn(dob, now) {
  let age = now.getUTCFullYear() - dob.year;
  const month = now.getUTCMonth() + 1 - dob.month;
  if (month < 0 || (month === 0 && now.getUTCDate() < dob.day)) age--;
  return age;
}

// Turn a Stripe Identity session into our own status. Unexpected data fails closed.
export function evaluateSession(session, user, now = new Date()) {
  if (session?.metadata?.userId !== user._id.toString()) {
    return null; // Not this member's session: change nothing.
  }

  if (session.status === "canceled") return { status: "none", reason: "" };
  if (session.status === "processing") return { status: "in_review", reason: "" };
  if (session.status === "requires_input") {
    return { status: session.last_error ? "declined" : "pending", reason: "" };
  }
  if (session.status !== "verified") return { status: "pending", reason: "" };

  const dob = session.verified_outputs?.dob;
  if (!dob?.year || !dob?.month || !dob?.day) {
    return { status: "in_review", reason: "dob_missing" };
  }

  if (ageOn(dob, now) < MINIMUM_AGE) {
    return { status: "declined", reason: "under_age" };
  }

  const documentDob = `${dob.year}-${pad(dob.month)}-${pad(dob.day)}`;
  if (documentDob !== user.dateOfBirth.toISOString().slice(0, 10)) {
    return { status: "declined", reason: "dob_mismatch" };
  }

  return { status: "verified", reason: "" };
}
