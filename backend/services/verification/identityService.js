// Stripe Identity. Server-side only.
import Stripe from "stripe";
import { getStripe } from "../subscription/stripeService.js";

export const isConfigured = () =>
  Boolean(
    process.env.STRIPE_SECRET_KEY &&
    process.env.STRIPE_IDENTITY_KEY &&
    process.env.APP_URL
  );

// Date of birth can only be read with a restricted key (rk_...).
let restricted;
export const getRestrictedStripe = () =>
  (restricted ||= new Stripe(process.env.STRIPE_IDENTITY_KEY));

export const createVerificationSession = (userId, consent) =>
  getStripe().identity.verificationSessions.create({
    type: "document",
    options: {
      document: {
        allowed_types: ["driving_license", "id_card", "passport"],
        require_live_capture: true,
        require_matching_selfie: true,
      },
    },
    client_reference_id: userId,
    metadata: {
      userId,
      consentAt: consent.givenAt.toISOString(),
      consentVersion: consent.version,
    },
    return_url: `${process.env.APP_URL}/verify`,
  });

export async function getSession(sessionId) {
  const session = await getRestrictedStripe().identity.verificationSessions.retrieve(
    sessionId,
    { expand: ["verified_outputs.dob"] }
  );

  // Hosted links are short-lived, so fetch a fresh one for unfinished sessions.
  if (session.status === "requires_input" && !session.last_error) {
    const fresh = await getStripe().identity.verificationSessions.retrieve(sessionId);
    return { ...session, url: fresh.url };
  }

  return session;
}
