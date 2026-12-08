
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  FaArrowLeft,
  FaCrown,
  FaHeart,
  FaCalendarAlt,
  FaCheckCircle,
  FaCreditCard,
  FaLock,
  FaSpinner,
  FaSyncAlt,
  FaShieldAlt,
  FaClock,
  FaExclamationCircle,
} from "react-icons/fa";

import {
  billingAPI,
} from "../../api/axios";

const panel =
  "rounded-2xl border border-white/10 bg-[#211a2c] p-6 sm:p-8";

function formatDate(value) {
  if (!value) return "Not applicable";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "Unavailable"
    : date.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
}

function money(cents, currency = "USD") {
  if (typeof cents !== "number") {
    return "Not configured";
  }

  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
  }).format(cents / 100);
}

export default function Billing() {
  const [billing, setBilling] = useState(null);
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [opening, setOpening] = useState(false);
  const [notice, setNotice] = useState("");

  const openPortal = async () => {
    if (opening) return;
    setOpening(true);
    setError("");
    try {
      const { data } = await billingAPI.portal();
      window.location.assign(data.url);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to open billing management."
      );
      setOpening(false);
    }
  };

  const loadBilling = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      // Just back from checkout: fetch the result without waiting for the webhook.
      const params = new URLSearchParams(window.location.search);
      const returned = params.get("checkout") === "success";
      if (returned) await billingAPI.refresh();

      const [billingResult, configResult] =
        await Promise.all([
          billingAPI.getMe(),
          billingAPI.getConfig(),
        ]);

      setBilling(billingResult.data);
      setConfig(configResult.data);
      if (returned) {
        setNotice(billingResult.data.membership?.isPremium && !billingResult.data.membership?.isTrial ? "Your membership is active." : "Payment confirmation is pending. Refresh your subscription status shortly.");
        const url = new URL(window.location.href);
        url.searchParams.delete("checkout");
        window.history.replaceState(window.history.state, "", url);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load billing details."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBilling();
  }, [loadBilling]);

  const membership = billing?.membership;
  const subscriptions = billing?.subscriptions || [];
  const plans = (config?.plans || []).filter(plan => Number.isFinite(plan.priceCents));
  const current = subscriptions.find(sub => ["active", "trialing", "past_due"].includes(sub.status));
  const refreshStatus = async () => {
    setLoading(true); setError("");
    try { await billingAPI.refresh(); await loadBilling(); setNotice("Subscription status refreshed."); }
    catch (err) { setError(err.response?.data?.message || "Unable to refresh subscription."); setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-dark text-white">



      <main className="mx-auto max-w-6xl space-y-7 px-4 py-6 sm:px-7">

        <div>
          <p className="text-xs font-bold uppercase tracking-[3px] text-brand-light">
            Account & Membership
          </p>

          <h1 className="mt-4 font-heading text-3xl font-extrabold sm:text-4xl">
            Billing & Subscription
          </h1>

          <p className="mt-3 text-sm leading-7 text-gray-400">
            Review your membership, plan options and
            subscription history.
          </p>
        </div>

        {notice && <p role="status" className="rounded-xl border border-brand/20 bg-brand/10 p-4 text-sm text-brand-light">{notice}</p>}
        {error && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/25 bg-red-500/10 p-5 text-sm text-red-300"
          >
            <span className="flex items-center gap-2">
              <FaExclamationCircle />
              {error}
            </span>

            <button
              type="button"
              onClick={loadBilling}
              className="font-semibold"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-gray-400">
            <FaSpinner className="animate-spin text-2xl text-brand" />
            Loading billing details...
          </div>
        ) : !error && (
          <>
            <section className="relative overflow-hidden rounded-3xl border border-brand/25 bg-gradient-to-r from-[#4d243e] via-[#2b1c37] to-[#1b182b] p-7 sm:p-10">
              <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-brand/20 blur-[95px]" />

              <div className="relative">
                <span className="inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/15 px-4 py-2 text-xs font-semibold text-brand-light">
                  <FaCrown />
                  Current Membership
                </span>

                <h2 className="mt-5 font-heading text-3xl font-bold capitalize sm:text-4xl">
                  LastLink {membership?.plan || "Free"}
                </h2>

                <p className="mt-3 text-sm text-gray-300">
                  {membership?.isTrial
                    ? "Your limited-time trial is active."
                    : membership?.isPremium
                    ? "Your premium membership is active."
                    : "Your free membership is active."}
                </p>

                {membership?.isTrial && (
                  <p className="mt-5 flex items-center gap-2 text-sm text-brand-light">
                    <FaClock />
                    Trial ends: {formatDate(membership.trialEndsAt)}
                  </p>
                )}

                {!membership?.isTrial &&
                  membership?.isPremium &&
                  membership?.currentPeriodEndsAt && (
                    <p className="mt-5 flex items-center gap-2 text-sm text-brand-light">
                      <FaCalendarAlt />
                      Current period ends:{" "}
                      {formatDate(membership.currentPeriodEndsAt)}
                    </p>
                  )}
              </div>
            </section>

            {current?.status === "past_due" && <div role="alert" className="rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-5 text-sm text-yellow-200">Your payment needs attention. Use Manage billing to update your payment method.</div>}
            {current?.cancelAtPeriodEnd && <p className="rounded-xl border border-white/10 p-4 text-sm text-gray-300">Your plan is scheduled to end on {formatDate(current.currentPeriodEnd)}.</p>}
            <div className="grid gap-5 sm:grid-cols-3">
              <div className={panel}>
                <FaShieldAlt className="mb-5 text-2xl text-brand" />
                <p className="text-sm text-gray-400">
                  Membership
                </p>
                <h3 className="mt-2 font-heading text-xl font-bold capitalize">
                  {membership?.plan || "free"}
                </h3>
              </div>

              <div className={panel}>
                <FaCalendarAlt className="mb-5 text-2xl text-brand" />
                <p className="text-sm text-gray-400">
                  Billing Cycle
                </p>
                <h3 className="mt-2 font-heading text-xl font-bold">
                  {current?.interval || "None"}
                </h3>
              </div>

              <div className={panel}>
                <FaCreditCard className="mb-5 text-2xl text-brand" />
                <p className="text-sm text-gray-400">
                  Payment status
                </p>
                <h3 className="mt-2 font-heading text-xl font-bold">
                  {current?.status?.replaceAll("_", " ") || "No paid plan"}
                </h3>
              </div>
            </div>

            <section className={panel}>
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-heading text-2xl font-bold">
                    Subscription Options
                  </h2>
                  <p className="mt-2 text-sm text-gray-400">
                    Configured membership options.
                  </p>
                </div>

                {billing?.cancellationAvailable ? (
                  <button
                    type="button"
                    onClick={openPortal}
                    disabled={opening}
                    className="rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
                  >
                    {opening ? "Opening Stripe…" : "Manage billing or cancel"}
                  </button>
                ) : !config?.checkoutAvailable && (
                  <span className="flex items-center gap-2 rounded-full bg-white/5 px-4 py-2 text-xs text-gray-400">
                    <FaLock />
                    Checkout pending
                  </span>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {plans.map((plan) => (
                  <div
                    key={plan.code}
                    className="rounded-2xl border border-white/10 bg-[#17111f] p-5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="font-heading text-lg font-bold">
                        {plan.name}
                      </h3>

                      <span className="rounded-full bg-brand/10 px-3 py-1.5 text-xs capitalize text-brand-light">
                        {plan.interval}
                      </span>
                    </div>

                    <p className="mt-5 font-heading text-xl font-bold">
                      {money(
                        plan.priceCents,
                        plan.currency
                      )}
                    </p>

                    <p className="mt-2 text-xs text-gray-500">
                      {plan.checkoutAvailable
                        ? "Subscribe from View Plans."
                        : "Not available yet."}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className={panel}>
              <div className="mb-6 flex items-center justify-between gap-4">
                <h2 className="font-heading text-2xl font-bold">
                  Subscription History
                </h2>
                <button
                  type="button"
                  onClick={refreshStatus}
                  disabled={loading}
                  className="flex items-center gap-2 text-xs text-gray-400 hover:text-white"
                >
                  <FaSyncAlt />
                  Refresh
                </button>
              </div>

              {subscriptions.length === 0 ? (
                <div className="rounded-xl bg-white/[0.035] p-8 text-center">
                  <FaCheckCircle className="mx-auto text-3xl text-brand" />

                  <h3 className="mt-4 font-semibold">
                    No paid subscriptions yet
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-gray-400">
                    Your existing Free membership or
                    no-card trial requires no payment.
                    Future verified subscriptions will
                    appear here.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-white/10 text-xs text-gray-500">
                        <th className="pb-4">Plan</th>
                        <th className="pb-4">Status</th>
                        <th className="pb-4">Amount</th>
                        <th className="pb-4">Period End</th>
                      </tr>
                    </thead>

                    <tbody>
                      {subscriptions.map((sub) => (
                        <tr
                          key={sub.id}
                          className="border-b border-white/[0.06]"
                        >
                          <td className="py-4 capitalize">
                            {sub.tier} / {sub.interval}
                          </td>
                          <td className="py-4 capitalize">
                            <span className={`rounded-full px-2 py-1 text-xs ${sub.status === "active" ? "bg-emerald-500/10 text-emerald-300" : sub.status === "past_due" ? "bg-yellow-500/10 text-yellow-300" : "bg-white/5 text-gray-300"}`}>{sub.status.replaceAll("_", " ")}</span>
                            {sub.cancelAtPeriodEnd &&
                              " (ending)"}
                          </td>
                          <td className="py-4">
                            {money(
                              sub.amountCents,
                              sub.currency
                            )}
                          </td>
                          <td className="py-4">
                            {formatDate(sub.currentPeriodEnd)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="flex items-start gap-4 rounded-2xl border border-white/10 bg-white/[0.025] p-6">
              <FaLock className="mt-1 shrink-0 text-brand-light" />

              <div>
                <h3 className="font-semibold">
                  Secure billing configuration
                </h3>

                <p className="mt-3 text-sm leading-7 text-gray-400">
                  LastLink will activate paid memberships
                  only through an approved payment provider
                  and verified payment events. No payment
                  details are collected on this page.
                </p>
              </div>
            </section>
          </>
        )}

        <footer className="border-t border-white/10 pt-7 text-center text-xs text-gray-600">
          © {new Date().getFullYear()} LastLink
        </footer>
      </main>
    </div>
  );
}
