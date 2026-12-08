
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import {
  FaHeart,
  FaCrown,
  FaStar,
  FaCheck,
  FaTimes,
  FaArrowLeft,
  FaGift,
  FaLock,
  FaClock,
  FaSpinner,
  FaShieldAlt,
  FaBolt,
  FaSyncAlt,
} from "react-icons/fa";

import {
  subscriptionAPI,
  billingAPI,
} from "../../api/axios";

const PLAN_DESCRIPTIONS = {
  free: "Start meeting people and explore LastLink.",
  plus: "More freedom to connect with the people you like.",
  vip: "The ultimate LastLink membership experience.",
};

const FEATURE_LABELS = {
  dailyLikes: "Daily likes",
  dailySuperLikes: "Daily Super Likes",
  dailyAI: "AI assistance requests per day",
  seeLikes: "See who liked you",
  advancedFilters: "Advanced discovery filters",
  readReceipts: "Read receipts",
  priorityDiscovery: "Priority discovery",
  monthlyBoosts: "Monthly profile boosts",
  messaging: "Messaging with matches",
};

const FEATURE_ORDER = [
  "dailyLikes",
  "dailySuperLikes",
  "messaging",
  "seeLikes",
  "advancedFilters",
  "readReceipts",
  "monthlyBoosts",
  "dailyAI",
  "priorityDiscovery",
];

function formatFeature(value, key) {
  if (typeof value === "boolean") {
    return value;
  }

  if (value === null) {
    return "Unlimited";
  }

  if (key === "dailySuperLikes") return value > 0 ? value + " / day" : false;
  if (key === "monthlyBoosts") {
    return value === 0
      ? false
      : `${value} / month (30 min each)`;
  }

  return value == null ? false : String(value);
}

function countdown(seconds) {
  const safe = Math.max(0, Math.floor(seconds));

  const days = Math.floor(safe / 86400);
  const hours = Math.floor((safe % 86400) / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;

  const pad = (n) => String(n).padStart(2, "0");

  return days > 0
    ? `${days}d ${pad(hours)}h ${pad(minutes)}m`
    : `${pad(hours)}:${pad(minutes)}:${pad(secs)}`;
}

export default function Premium() {
  const [plans, setPlans] = useState([]);
  const [membership, setMembership] = useState(null);

  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [remaining, setRemaining] = useState(0);

  const [billing, setBilling] = useState(null);
  const [redirecting, setRedirecting] = useState(false);
  const [config, setConfig] = useState(null);
  const expiredTrial = useRef(null);
  const [interval, setIntervalChoice] = useState("month");
  const yearlyAvailable = config?.plans?.some(p => p.interval === "year" && p.checkoutAvailable && Number.isFinite(p.priceCents));

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [plansResponse, membershipResponse, billingResponse, configResponse] =
        await Promise.all([
          subscriptionAPI.getPlans(),
          subscriptionAPI.getMe(),
          billingAPI.getMe(),
          billingAPI.getConfig(),
        ]);

      setBilling(billingResponse.data);
      setConfig(configResponse.data);

      setPlans(plansResponse.data.plans || []);
      setMembership(membershipResponse.data.membership);

      setRemaining(
        membershipResponse.data.membership
          ?.trialRemainingSeconds || 0
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load membership information."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!membership?.isTrial) return;

    const timer = window.setInterval(() => {
      setRemaining((current) =>
        Math.max(0, current - 1)
      );
    }, 1000);

    return () => window.clearInterval(timer);
  }, [membership?.isTrial]);

  useEffect(() => {
    if (!membership?.isTrial) {
      expiredTrial.current = null;
      return;
    }
    const key = membership.trialEndsAt || "trial";
    if (remaining === 0 && expiredTrial.current !== key) {
      expiredTrial.current = key;
      loadData();
    }
  }, [membership?.isTrial, membership?.trialEndsAt, remaining, loadData]);

  // Send the member to Stripe's hosted checkout or billing portal.
  const goToStripe = async (request) => {
    setRedirecting(true);
    setError("");

    try {
      const { data } = await request();
      window.location.assign(data.url);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to open the payment page."
      );
      setRedirecting(false);
    }
  };

  const activateTrial = async () => {
    if (
      starting ||
      !membership?.trialAvailable
    ) {
      return;
    }

    setStarting(true);
    setError("");
    setNotice("");

    try {
      const { data } =
        await subscriptionAPI.startTrial();

      setMembership(data.membership);
      setRemaining(
        data.membership.trialRemainingSeconds
      );

      setNotice(
        "Your Plus trial is active! Explore your premium benefits."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to start your free trial."
      );
    } finally {
      setStarting(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark text-white">



      <main className="mx-auto max-w-7xl space-y-7 px-4 py-6 sm:px-7">

        {/* PREMIUM HERO */}
        <section className="ll-hero relative overflow-hidden rounded-3xl px-5 py-9 text-center sm:px-10 sm:py-12">
          <div className="pointer-events-none absolute -left-20 top-0 h-72 w-72 rounded-full bg-brand/20 blur-[90px]" />
          <div className="pointer-events-none absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-purple-500/20 blur-[90px]" />

          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-yellow-500/25 bg-yellow-500/10 px-5 py-2 text-xs font-bold uppercase tracking-widest text-yellow-300">
              <FaCrown />
              LastLink Memberships
            </span>

            <h1 className="mx-auto mt-7 max-w-3xl font-heading text-4xl font-extrabold leading-tight sm:text-5xl">
              More ways to make
              <span className="block text-brand-light">
                meaningful connections.
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-xl text-sm leading-8 text-gray-300">
              Start with a free account, explore premium
              benefits, and choose the membership that
              fits your dating experience.
            </p>
          </div>
        </section>

        {/* ALERTS */}
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300"
          >
            {error}
            <button type="button" onClick={loadData} disabled={loading || redirecting || starting} className="ml-4 underline font-semibold"><FaSyncAlt className="inline mr-1" /> Retry</button>
          </div>
        )}

        {notice && (
          <div
            role="status"
            className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-300"
          >
            <FaCheck />
            {notice}
          </div>
        )}

        {loading ? (
          <div className="flex min-h-60 items-center justify-center gap-3 text-gray-400">
            <FaSpinner className="animate-spin text-brand" />
            Loading your membership...
          </div>
        ) : membership && plans.length > 0 && config ? (
          <>
            {/* CURRENT MEMBERSHIP */}
            <section className="flex flex-col gap-5 rounded-2xl border border-white/10 bg-dark-card p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-gray-500">
                  Your current membership
                </p>

                <h2 className="mt-3 font-heading text-2xl font-bold capitalize">
                  LastLink {membership?.plan || "free"}
                </h2>

                <p className="mt-2 text-sm text-gray-400">
                  {membership?.isTrial
                    ? "Enjoying a limited-time Plus trial"
                    : membership?.isPremium
                      ? "Your premium benefits are active"
                      : "Your free membership is active"}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <FaShieldAlt className="text-emerald-400" />
                <span className="text-sm text-gray-300">
                  {membership?.isTrial
                    ? "Trial"
                    : membership?.isPremium
                      ? "Premium"
                      : "Free"}{" "}
                  access
                </span>
                <Link to="/billing" className="ml-auto rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold text-brand-light">Billing details</Link>
              </div>
            </section>

            {/* ACTIVE TRIAL */}
            {membership?.isTrial && (
              <section className="rounded-2xl border border-brand/30 bg-brand/[0.07] p-7 text-center">
                <FaClock className="mx-auto text-3xl text-brand-light" />

                <h2 className="mt-4 font-heading text-2xl font-bold">
                  Your Plus Trial Is Active
                </h2>

                <p className="mt-3 text-sm text-gray-400">
                  Your remaining trial time
                </p>

                <p className="mt-5 font-heading text-4xl font-extrabold tabular-nums text-brand-light">
                  {countdown(remaining)}
                </p>

                <p className="mt-4 text-xs text-gray-400">
                  After the trial, your account returns to
                  Free automatically. No automatic charge.
                </p>
              </section>
            )}

            {/* ELIGIBLE FREE TRIAL */}
            {membership?.trialAvailable && (
              <section className="flex flex-col gap-6 rounded-2xl border border-brand/30 bg-gradient-to-r from-[#3f2135] to-[#271b32] p-7 sm:flex-row sm:items-center sm:justify-between sm:p-9">
                <div className="max-w-xl">
                  <div className="flex items-center gap-3 text-brand-light">
                    <FaGift size={24} />
                    <span className="text-xs font-bold uppercase tracking-widest">
                      One-Time Free Trial
                    </span>
                  </div>

                  <h2 className="mt-4 font-heading text-2xl font-bold">
                    Try Plus for {membership.trialHours} hours
                  </h2>

                  <p className="mt-3 text-sm leading-7 text-gray-300">
                    Explore Plus-level access for a limited
                    time. No credit card, no recurring billing,
                    and no automatic paid upgrade.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={activateTrial}
                  disabled={starting || redirecting}
                  className="flex shrink-0 items-center justify-center gap-3 rounded-xl bg-brand px-7 py-4 text-sm font-bold text-white transition hover:bg-brand-dark disabled:opacity-50"
                >
                  {starting ? (
                    <FaSpinner className="animate-spin" />
                  ) : (
                    <FaBolt />
                  )}

                  {starting
                    ? "Activating..."
                    : "Activate Free Trial"}
                </button>
              </section>
            )}

            {/* PLAN CARDS */}
            <section>
              <div className="mb-8 text-center">
                <h2 className="font-heading text-3xl font-bold">
                  Compare Membership Plans
                </h2>

                <p className="mt-3 text-sm text-gray-400">
                  Transparent features, with no hidden
                  upgrades or simulated member activity.
                </p>
              </div>

              {yearlyAvailable && <div className="mx-auto mb-8 flex w-fit gap-1 rounded-xl border border-white/10 bg-dark-card p-1" role="group" aria-label="Billing frequency">
                {["month", "year"].map(value => <button key={value} type="button" aria-pressed={interval === value} disabled={starting || redirecting} onClick={() => setIntervalChoice(value)} className={`rounded-lg px-5 py-2 text-sm ${interval === value ? "bg-brand text-white" : "text-gray-300"}`}>{value === "month" ? "Monthly" : "Yearly"}</button>)}
              </div>}
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {plans.map((plan) => {
                  const option = config?.plans?.find((item) => item.tier === plan.id && item.interval === interval);
                  const price = typeof option?.priceCents === "number" ? new Intl.NumberFormat(undefined, { style: "currency", currency: option.currency || "USD" }).format(option.priceCents / 100) : "Not configured";
                  const featured = plan.id === "plus";
                  const current =
                    membership?.plan === plan.id;

                  return (
                    <article
                      key={plan.id}
                      className={`ll-plan ll-lift relative flex flex-col rounded-3xl border p-6 sm:p-7 ${featured
                          ? "ll-plan-plus border-brand/50"
                          : plan.id === "vip" ? "ll-plan-vip border-yellow-500/25" : "border-white/10"
                        }`}
                    >
                      {featured && (
                        <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand px-4 py-1.5 text-[11px] font-bold text-white">
                          RECOMMENDED
                        </span>
                      )}

                      <div className={`mb-6 flex h-14 w-14 items-center justify-center rounded-2xl ${plan.id === "vip" ? "bg-yellow-500/10 text-yellow-300" : "bg-brand/15 text-brand-light"}`}>
                        {plan.id === "vip" ? (
                          <FaCrown size={24} />
                        ) : plan.id === "plus" ? (
                          <FaStar size={24} />
                        ) : (
                          <FaHeart size={24} />
                        )}
                      </div>

                      <h3 className="font-heading text-2xl font-bold">
                        {plan.name}
                      </h3>

                      <p className="mt-3 min-h-12 text-sm leading-6 text-gray-400">
                        {PLAN_DESCRIPTIONS[plan.id]}
                      </p>


                      <div className="my-7 border-t border-white/10 pt-6">
                        {plan.id === "free" ? (
                          <p className="font-heading text-4xl font-bold">
                            $0
                            <span className="ml-2 text-sm font-normal text-gray-400">
                              Free
                            </span>
                          </p>
                        ) : (
                          <>
                            <p className="font-heading text-4xl font-bold text-white">
                              {price}

                              <span className="ml-2 text-sm font-normal text-gray-400">
                                /{interval}
                              </span>
                            </p>

                            <p className="mt-2 text-xs text-gray-500">
                              {plan.id === "plus"
                                ? "5 profile contacts per month · Unlimited Likes"
                                : "See Who Liked You · Unlimited messaging"}
                            </p>
                          </>
                        )}
                      </div>


                      <div className="flex-1 space-y-4">
                        {FEATURE_ORDER.map((key) => {
                          const value = formatFeature(
                            key === "messaging" ? (plan.messaging ? plan.maxMessagingContacts === null ? "Unlimited contacts" : `${plan.maxMessagingContacts} contacts / month` : false) : plan[key],
                            key
                          );

                          return (
                            <div
                              key={key}
                              className="flex items-start gap-3 text-sm"
                            >
                              {value === false ? (
                                <FaTimes className="mt-1 shrink-0 text-gray-600" />
                              ) : (
                                <FaCheck className="mt-1 shrink-0 text-emerald-400" />
                              )}

                              <div>
                                <p className="text-gray-300">
                                  {FEATURE_LABELS[key]}
                                </p>

                                {typeof value === "string" && (
                                  <p className="mt-1 text-xs text-gray-500">
                                    {value}
                                  </p>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div className="mt-8">
                        {plan.id !== "free" && (billing?.hasSubscription ? billing?.cancellationAvailable : option?.checkoutAvailable && typeof option?.priceCents === "number") ? (
                          <>
                            <button
                              type="button"
                              disabled={redirecting || starting || loading}
                              onClick={() =>
                                goToStripe(
                                  billing.hasSubscription
                                    ? billingAPI.portal
                                    : () => billingAPI.checkout(option.code)
                                )
                              }
                              className={`w-full rounded-xl px-5 py-3.5 text-sm font-semibold text-white disabled:opacity-50 ${plan.id === "vip" ? "bg-[#80582f] hover:bg-[#966b3c]" : "ll-primary"}`}
                            >
                              {redirecting ? "Opening secure billing…" : billing.hasSubscription
                                ? current ? "Manage current plan" : "Change plan in billing"
                                : `Subscribe to ${plan.id === "vip" ? "VIP" : "Plus"}`}
                            </button>

                            {!billing.hasSubscription && (
                              <p className="mt-3 text-center text-xs leading-5 text-gray-400">
                                {price} per {interval},
                                charged today and renewed automatically until you
                                cancel. Cancel anytime from Billing.{" "}
                                <Link to="/legal/terms" className="underline">Terms</Link>
                              </p>
                            )}
                          </>
                        ) : (
                          <div
                            className={`flex w-full items-center justify-center gap-2 rounded-xl border px-5 py-3.5 text-sm font-semibold ${current
                                ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                                : "border-white/10 bg-white/5 text-gray-400"
                              }`}
                          >
                            {current ? (
                              <>
                                <FaCheck />
                                Current Access
                              </>
                            ) : plan.id === "free" ? (
                              "Free Membership"
                            ) : (
                              <>
                                <FaLock />
                                Checkout unavailable
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            <section className="rounded-2xl border border-white/10 bg-dark-card p-5 sm:p-7">
              <h2 className="font-heading text-xl font-bold">Membership questions</h2>
              {[
                ["How does the free trial work?", "Eligible members can activate a one-time Plus trial. No card is required and it does not automatically become a paid plan."],
                ["How can I change or cancel my plan?", "Open Billing to manage your subscription through Stripe. Available changes depend on your billing account and portal configuration."],
                ["When do premium benefits activate?", "After Stripe confirms your payment and the application verifies your subscription. Use Refresh in Billing if the confirmation is delayed."]
              ].map(([q,a]) => <details key={q} className="border-b border-white/10 py-4 last:border-0"><summary className="cursor-pointer font-semibold">{q}</summary><p className="mt-3 text-sm leading-6 text-gray-300">{a}</p></details>)}
            </section>
            {/* ACCOUNT NOTE */}
            <section className="rounded-2xl border border-white/10 bg-white/[0.025] p-6">
              <div className="flex items-start gap-4">
                <FaShieldAlt className="mt-1 shrink-0 text-brand-light" />

                <div>
                  <h3 className="font-semibold">
                    Your membership is under your control
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-gray-400">
                    The free trial does not require payment
                    information. Paid subscriptions are
                    processed by Stripe, and you can cancel
                    them from your Billing page.
                  </p>
                </div>
              </div>
            </section>
          </>
        ) : (
          <p className="rounded-2xl border border-white/10 p-6 text-gray-300">Membership details are unavailable. Please retry before subscribing.</p>
        )}

        <footer className="border-t border-white/10 pt-7 text-center text-xs text-gray-500">
          © {new Date().getFullYear()} LastLink
        </footer>
      </main>
    </div>
  );
}
