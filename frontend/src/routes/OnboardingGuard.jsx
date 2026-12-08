
import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";

import { FaHeart } from "react-icons/fa";

import api from "../api/axios";

export default function OnboardingGuard() {
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const checkProfile = async () => {
      try {
        const { data } = await api.get("/profile/me");

        if (!active) return;

        setStatus(
          data.profile?.onboarding?.completed
            ? "complete"
            : "incomplete"
        );
      } catch (err) {
        if (!active) return;

        setError(
          err.response?.data?.message ||
            "Unable to verify your profile."
        );
        setStatus("error");
      }
    };

    checkProfile();

    return () => {
      active = false;
    };
  }, []);

  if (status === "loading") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-dark">
        <FaHeart className="animate-pulse text-4xl text-brand" />
        <p className="text-sm text-gray-400">
          Checking your member profile...
        </p>
      </div>
    );
  }

  if (status === "incomplete") {
    return <Navigate to="/onboarding" replace />;
  }

  if (status === "error") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-dark px-5 text-center">
        <h2 className="font-heading text-2xl font-bold">
          Unable to load your profile
        </h2>

        <p role="alert" className="text-sm text-gray-400">
          {error}
        </p>

        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  return <Outlet />;
}
