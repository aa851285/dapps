import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaCheckCircle, FaShieldAlt, FaSpinner } from "react-icons/fa";

import api from "../../api/axios";

const MESSAGES = {
  pending: "Your verification is not finished yet.",
  in_review: "Your verification is being reviewed.",
  declined: "We could not verify your ID.",
  dob_mismatch: "The date of birth on your ID does not match your account. Please contact support.",
  under_age: "You must be at least 21 to use LastLink.",
};

const button =
  "w-full rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white disabled:opacity-50";

export default function Verify() {
  const [state, setState] = useState(null);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const call = async (request) => {
    setBusy(true);
    setError("");
    try {
      const { data } = await request();
      setState(data.verification);
      return data.verification;
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong. Please try again.");
      return null;
    } finally {
      setBusy(false);
    }
  };

  // Ask for the latest result, including after returning from Stripe.
  useEffect(() => {
    let active = true;
    api.get("/verification/me")
      .then(({ data }) =>
        data.verification.status === "pending" || data.verification.status === "in_review"
          ? api.post("/verification/refresh")
          : { data }
      )
      .then(({ data }) => active && setState(data.verification))
      .catch((err) =>
        active && setError(err.response?.data?.message || "Unable to load verification.")
      );
    return () => {
      active = false;
    };
  }, []);

  const start = async () => {
    const result = await call(() => api.post("/verification/start", { consent: true }));
    if (result?.url) window.location.assign(result.url);
  };

  const status = state?.status;

  return (
    <div className="flex min-h-screen items-center justify-center bg-dark px-5 py-10 text-white">
      <div className="w-full max-w-md space-y-5 rounded-2xl border border-white/10 bg-white/[0.025] p-6 text-center">
        {status === "verified"
          ? <FaCheckCircle className="mx-auto text-4xl text-green-400" />
          : <FaShieldAlt className="mx-auto text-4xl text-brand" />}

        <h1 className="font-heading text-2xl font-bold">
          {status === "verified" ? "ID verified" : "Verify your profile"}
        </h1>

        {!state && !error && <FaSpinner className="mx-auto animate-spin" />}

        {MESSAGES[state?.reason || status] && (
          <p className="text-sm text-gray-300">{MESSAGES[state.reason || status]}</p>
        )}

        {(status === "none" || status === "declined") && (
          <>
            <p className="text-sm text-gray-400">
              Take a photo of your driver&apos;s license, state ID or passport, then a live selfie.
            </p>
            <label className="flex gap-3 text-left text-xs leading-5 text-gray-300">
              <input
                type="checkbox"
                checked={consent}
                onChange={(event) => setConsent(event.target.checked)}
              />
              <span>
                I consent in writing to LastLink and its verification provider, Stripe,
                collecting my ID images and a scan of my face to confirm my identity and
                age. This data is kept and deleted as described in the{" "}
                <Link to="/legal/privacy" className="underline">Privacy Policy</Link>.
              </span>
            </label>
            <button type="button" className={button} disabled={!consent || busy} onClick={start}>
              {busy ? "Please wait..." : "Start verification"}
            </button>
          </>
        )}

        {status === "pending" && state.url && (
          <a className={`${button} block`} href={state.url}>Continue verification</a>
        )}

        {(status === "pending" || status === "in_review") && (
          <button
            type="button"
            className="text-sm underline"
            disabled={busy}
            onClick={() => call(() => api.post("/verification/refresh"))}
          >
            Check status
          </button>
        )}

        {error && <p role="alert" className="text-sm text-red-400">{error}</p>}

        {state && (
          <Link to="/dashboard" className="block text-sm text-gray-400 underline">
            {status === "verified" || state.required ? "Go to dashboard" : "Skip for now"}
          </Link>
        )}
      </div>
    </div>
  );
}
