
import { Link } from "react-router-dom";

import {
  FaHeart,
  FaCheck,
  FaUser,
  FaInfoCircle,
  FaStar,
  FaSlidersH,
  FaCamera,
  FaShieldAlt,
} from "react-icons/fa";

import { ONBOARDING_STEPS } from "../../constants/onboarding";

const icons = [
  FaUser,
  FaInfoCircle,
  FaStar,
  FaSlidersH,
  FaCamera,
];

export default function OnboardingSidebar({
  step,
  maxVisitedStep,
  onStepChange,
  completion,
}) {
  const stepProgress = Math.round(
    ((step - 1) / (ONBOARDING_STEPS.length - 1)) * 100
  );

  return (
    <>
      {/* DESKTOP SIDEBAR */}
      <aside className="relative hidden w-[330px] shrink-0 flex-col overflow-hidden border-r border-white/10 bg-[#17111f] lg:flex xl:w-[360px]">
        <div className="pointer-events-none absolute -left-32 top-24 h-80 w-80 rounded-full bg-brand/10 blur-[100px]" />

        <div className="relative border-b border-white/10 px-8 py-8">
          <Link
            to="/onboarding"
            className="inline-flex items-center gap-3"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand text-white shadow-lg shadow-brand/20">
              <FaHeart size={21} />
            </span>

            <span className="font-heading text-2xl font-extrabold tracking-tight">
              Last<span className="text-brand">Link</span>
            </span>
          </Link>
        </div>

        <div className="relative flex-1 px-7 py-9">
          <span className="text-[11px] font-bold uppercase tracking-[3px] text-brand-light">
            Welcome aboard
          </span>

          <h2 className="mt-3 font-heading text-3xl font-bold leading-tight">
            Create your
            <span className="block text-brand">
              dating profile.
            </span>
          </h2>

          <p className="mt-4 text-sm leading-7 text-gray-400">
            Complete these simple steps to start
            your LastLink journey.
          </p>

          <div className="mt-10 space-y-2">
            {ONBOARDING_STEPS.map((item, index) => {
              const Icon = icons[index];
              const active = step === item.number;
              const completed = step > item.number;
              const available =
                item.number <= maxVisitedStep;

              return (
                <button
                  key={item.number}
                  type="button"
                  disabled={!available || active}
                  onClick={() => onStepChange(item.number)}
                  className={`flex w-full items-center gap-4 rounded-2xl px-4 py-4 text-left transition ${
                    active
                      ? "border border-brand/30 bg-brand/15"
                      : "border border-transparent hover:bg-white/[0.04]"
                  } ${
                    !available
                      ? "cursor-not-allowed opacity-45"
                      : ""
                  }`}
                >
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                      completed
                        ? "bg-emerald-500/15 text-emerald-400"
                        : active
                        ? "bg-brand text-white"
                        : "bg-white/[0.06] text-gray-400"
                    }`}
                  >
                    {completed ? (
                      <FaCheck size={16} />
                    ) : (
                      <Icon size={17} />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-semibold ${
                        active
                          ? "text-white"
                          : "text-gray-300"
                      }`}
                    >
                      {item.title}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {completed
                        ? "Previously visited"
                        : item.subtitle}
                    </p>
                  </div>

                  {active && (
                    <div className="h-2 w-2 rounded-full bg-brand" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative border-t border-white/10 p-7">
          <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-300">
                Profile completion
              </span>

              <span className="text-xs font-bold text-brand-light">
                {completion}%
              </span>
            </div>

            <div
              className="h-2 overflow-hidden rounded-full bg-white/10"
              role="progressbar"
              aria-label="Profile completion"
              aria-valuenow={completion}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-brand transition-all duration-500"
                style={{ width: `${completion}%` }}
              />
            </div>

            <div className="mt-5 flex items-start gap-3">
              <FaShieldAlt className="mt-1 shrink-0 text-brand-light" />

              <p className="text-xs leading-6 text-gray-400">
                Your profile will be submitted for review
                after onboarding.
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* MOBILE BROWSER HEADER */}
      <header className="border-b border-white/10 bg-[#17111f] px-5 py-5 lg:hidden">
        <div className="flex items-center justify-between">
          <Link
            to="/onboarding"
            className="flex items-center gap-2 font-heading text-xl font-extrabold"
          >
            <FaHeart className="text-brand" />
            Last<span className="-ml-2 text-brand">Link</span>
          </Link>

          <span className="text-xs font-semibold text-gray-400">
            Step {step} of {ONBOARDING_STEPS.length}
          </span>
        </div>

        <div
          className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/10"
          role="progressbar"
          aria-label="Onboarding step progress"
          aria-valuenow={stepProgress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-brand transition-all"
            style={{ width: `${stepProgress}%` }}
          />
        </div>
      </header>
    </>
  );
}
