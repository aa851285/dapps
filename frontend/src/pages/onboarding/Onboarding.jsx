
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  FaArrowLeft,
  FaArrowRight,
  FaHeart,
  FaMapMarkerAlt,
  FaBriefcase,
  FaGraduationCap,
  FaCheck,
  FaSpinner,
  FaShieldAlt,
  FaExclamationCircle,
  FaMusic,
  FaPlane,
  FaCamera,
  FaFilm,
  FaDumbbell,
  FaUtensils,
  FaBook,
  FaGamepad,
  FaTree,
  FaCoffee,
  FaPaintBrush,
  FaFutbol,
  FaPaw,
  FaLaptop,
  FaHiking,
  FaSpa,
  FaHandsHelping,
  FaPen,
  FaUmbrellaBeach,
  FaCar,
  FaUsers,
  FaCompass,
  FaStar,
  FaRing,
  FaQuestionCircle,
} from "react-icons/fa";

import api from "../../api/axios";

import {
  milesToKm,
  kmToMiles,
} from "../../utils/distance";


import { useAuth } from "../../context/AuthContext";

import OnboardingSidebar from "../../components/onboarding/OnboardingSidebar";
import FormField, {
  inputStyles,
} from "../../components/onboarding/FormField";
import PhotoUploader from "../../components/onboarding/PhotoUploader";

import {
  INITIAL_PROFILE,
  ONBOARDING_STEPS,
  INTEREST_OPTIONS,
  RELATIONSHIP_GOALS,
  GENDER_OPTIONS,
  mapProfileToForm,
} from "../../constants/onboarding";

const interestIcons = {
  travel: FaPlane,
  music: FaMusic,
  photo: FaCamera,
  movies: FaFilm,
  fitness: FaDumbbell,
  cooking: FaUtensils,
  reading: FaBook,
  gaming: FaGamepad,
  nature: FaTree,
  coffee: FaCoffee,
  dancing: FaMusic,
  art: FaPaintBrush,
  sports: FaFutbol,
  animals: FaPaw,
  fashion: FaStar,
  technology: FaLaptop,
  hiking: FaHiking,
  yoga: FaSpa,
  food: FaUtensils,
  volunteer: FaHandsHelping,
  writing: FaPen,
  beach: FaUmbrellaBeach,
  road: FaCar,
  meditation: FaSpa,
};

const goalIcons = {
  heart: FaHeart,
  ring: FaRing,
  sparkle: FaStar,
  users: FaUsers,
  compass: FaCompass,
};

const sectionCard =
  "rounded-2xl border border-white/10 bg-white/[0.025] p-5 sm:p-7";

const trim = (value) =>
  typeof value === "string" ? value.trim() : "";

function validateStep(step, form) {
  if (step === 1) {
    if (trim(form.displayName).length < 2) {
      return "Enter a display name with at least 2 characters.";
    }

    if (!trim(form.location.country)) {
      return "Please enter your country.";
    }

    if (!trim(form.location.city)) {
      return "Please enter your city.";
    }

    if (!trim(form.occupation)) {
      return "Please enter your occupation.";
    }
  }

  if (step === 2) {
    if (!trim(form.bio)) {
      return "Please write something about yourself.";
    }

    if (!trim(form.education)) {
      return "Please enter your education.";
    }

    if (!form.relationshipGoal) {
      return "Choose your relationship goal.";
    }
  }

  if (step === 3) {
    if (form.interests.length < 3) {
      return "Select at least 3 interests to continue.";
    }

    if (form.interests.length > 15) {
      return "You can select a maximum of 15 interests.";
    }
  }

  if (step === 4) {
    if (!form.preferences.showMe.length) {
      return "Select at least one dating preference.";
    }

    if (
      form.preferences.minAge < 30 ||
      form.preferences.maxAge > 100 ||
      form.preferences.minAge >
      form.preferences.maxAge
    ) {
      return "Choose a valid age range between 30 and 100.";
    }

    if (
      form.preferences.maxDistanceKm < 1 ||
      form.preferences.maxDistanceKm > 500
    ) {
      return "Choose a distance between 1 and 500 km.";
    }
  }

  if (step === 5 && form.photos.length < 1) {
    return "Upload at least one profile photo to finish.";
  }

  return null;
}

function getStepPayload(step, form) {
  switch (step) {
    case 1:
      return {
        displayName: trim(form.displayName),
        occupation: trim(form.occupation),
        location: {
          country: trim(form.location.country),
          state: trim(form.location.state),
          city: trim(form.location.city),
        },
      };

    case 2:
      return {
        bio: trim(form.bio),
        education: trim(form.education),
        relationshipGoal: form.relationshipGoal,
      };

    case 3:
      return {
        interests: form.interests,
      };

    case 4:
      return {
        preferences: {
          minAge: Number(form.preferences.minAge),
          maxAge: Number(form.preferences.maxAge),
          maxDistanceKm: Number(
            form.preferences.maxDistanceKm
          ),
          showMe: form.preferences.showMe,
        },
      };

    default:
      return {};
  }
}

export default function Onboarding() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [form, setForm] = useState(INITIAL_PROFILE);
  const [step, setStep] = useState(1);
  const [maxVisitedStep, setMaxVisitedStep] = useState(1);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load saved MongoDB profile.
  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      try {
        const { data } = await api.get("/profile/me");

        if (!active) return;

        const existing = data.profile;

        if (existing?.onboarding?.completed) {
          navigate("/dashboard", { replace: true });
          return;
        }

        const mapped = mapProfileToForm(existing);

        const savedStep = Math.min(
          5,
          Math.max(
            1,
            Number(
              existing?.onboarding?.currentStep || 1
            )
          )
        );

        setForm(mapped);
        setStep(savedStep);
        setMaxVisitedStep(savedStep);
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
            "Unable to load your profile. Please refresh."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProfile();

    return () => {
      active = false;
    };
  }, [navigate]);

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setError("");
    setSuccess("");
  };

  const updateLocation = (field, value) => {
    setForm((previous) => ({
      ...previous,
      location: {
        ...previous.location,
        [field]: value,
      },
    }));

    setError("");
    setSuccess("");
  };

  const updatePreference = (field, value) => {
    setForm((previous) => ({
      ...previous,
      preferences: {
        ...previous.preferences,
        [field]: value,
      },
    }));

    setError("");
    setSuccess("");
  };

  const toggleInterest = (name) => {
    setForm((previous) => {
      const alreadySelected =
        previous.interests.includes(name);

      if (
        !alreadySelected &&
        previous.interests.length >= 15
      ) {
        setError("You can select up to 15 interests.");
        return previous;
      }

      const interests = alreadySelected
        ? previous.interests.filter(
          (item) => item !== name
        )
        : [...previous.interests, name];

      return { ...previous, interests };
    });

    setSuccess("");
  };

  const toggleGenderPreference = (value) => {
    setForm((previous) => {
      const current = previous.preferences.showMe;

      const showMe = current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value];

      return {
        ...previous,
        preferences: {
          ...previous.preferences,
          showMe,
        },
      };
    });

    setError("");
    setSuccess("");
  };

  const handlePhotosChange = (
    photos,
    completionPercentage
  ) => {
    setForm((previous) => ({
      ...previous,
      photos,
      completionPercentage:
        completionPercentage ??
        previous.completionPercentage,
    }));

    setError("");
  };

  // Save one step to the existing PATCH profile API.
  const saveCurrentStep = async (
    targetStep,
    mustValidate = true
  ) => {
    if (mustValidate) {
      const validationError = validateStep(step, form);

      if (validationError) {
        setError(validationError);
        return false;
      }
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const payload = {
        ...getStepPayload(step, form),
        onboardingStep: targetStep,
      };

      const { data } = await api.patch(
        "/profile/me",
        payload
      );

      const updated = data.profile;

      setForm((previous) => ({
        ...previous,
        completionPercentage:
          updated.completionPercentage,
      }));

      setStep(targetStep);
      setMaxVisitedStep((previous) =>
        Math.max(previous, targetStep)
      );

      return true;
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save your progress."
      );

      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleNext = async () => {
    if (saving || step >= 5) return;

    await saveCurrentStep(step + 1, true);
  };

  const handleBack = async () => {
    if (saving || step <= 1) return;

    // Save partial data when moving backward.
    await saveCurrentStep(step - 1, false);
  };

  const handleStepChange = async (targetStep) => {
    if (
      saving ||
      targetStep === step ||
      targetStep > maxVisitedStep
    ) {
      return;
    }

    // Do not skip forward with invalid current data.
    const validate = targetStep > step;

    await saveCurrentStep(targetStep, validate);
  };

  const handleFinish = async () => {
    if (saving) return;

    const validationError = validateStep(5, form);

    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    setSuccess("");
    setSaving(true);

    try {
      const { data } = await api.post(
        "/profile/complete"
      );

      if (data.success) {
        navigate("/verify", { replace: true });
      }
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Unable to complete your profile.";

      setError(message);

      // Refresh completion after a backend rejection.
      try {
        const response = await api.get("/profile/me");

        setForm(
          mapProfileToForm(response.data.profile)
        );
      } catch {
        // Keep the original error visible.
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-5 bg-dark">
        <FaHeart className="animate-pulse text-4xl text-brand" />
        <p className="text-sm text-gray-400">
          Loading your LastLink profile...
        </p>
      </div>
    );
  }

  const currentStep = ONBOARDING_STEPS[step - 1];

  return (
    <div className="flex min-h-screen flex-col bg-dark text-white lg:flex-row">

      <OnboardingSidebar
        step={step}
        maxVisitedStep={maxVisitedStep}
        onStepChange={handleStepChange}
        completion={form.completionPercentage}
      />

      <main className="relative min-w-0 flex-1">
        <div className="pointer-events-none absolute right-0 top-0 h-96 w-96 rounded-full bg-brand/[0.055] blur-[120px]" />

        <div className="relative mx-auto flex min-h-screen w-full max-w-5xl flex-col px-5 py-8 sm:px-10 lg:px-12 lg:py-12 xl:px-16">

          {/* TOP BAR */}
          <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[2px] text-brand-light">
                Complete your profile
              </p>

              <p className="mt-2 text-sm text-gray-500">
                Step {step} of 5
              </p>
            </div>

            <span className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.035] px-4 py-2 text-xs text-gray-300">
              <FaShieldAlt className="text-brand-light" />
              Private profile setup
            </span>
          </div>

          {/* TITLE */}
          <div className="mb-9">
            <h1 className="font-heading text-3xl font-bold leading-tight sm:text-4xl xl:text-5xl">
              {currentStep.subtitle}
              <span className="text-brand">.</span>
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-gray-400 sm:text-base">
              {currentStep.description}
            </p>
          </div>

          {/* ALERTS */}
          {error && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm leading-6 text-red-300"
            >
              <FaExclamationCircle className="mt-1 shrink-0" />
              {error}
            </div>
          )}

          {success && (
            <div
              role="status"
              className="mb-6 rounded-xl border border-green-500/20 bg-green-500/10 px-5 py-4 text-sm text-green-300"
            >
              {success}
            </div>
          )}

          {/* STEP CONTENT */}
          <div className="flex-1">

            {/* STEP 1: PERSONAL DETAILS */}
            {step === 1 && (
              <div className={sectionCard}>
                <div className="mb-7 flex items-center gap-3">
                  <FaMapMarkerAlt className="text-xl text-brand" />
                  <h2 className="font-heading text-xl font-bold">
                    Your Basic Information
                  </h2>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <FormField
                      name="displayName"
                      label="Display Name"
                      required
                      value={form.displayName}
                      onChange={(event) =>
                        updateField(
                          "displayName",
                          event.target.value
                        )
                      }
                      maxLength={60}
                      placeholder="What should people call you?"
                      hint="This name will appear on your dating profile."
                    />
                  </div>

                  <FormField
                    name="country"
                    label="Country"
                    required
                    value={form.location.country}
                    onChange={(event) =>
                      updateLocation(
                        "country",
                        event.target.value
                      )
                    }
                    maxLength={100}
                    placeholder="e.g. United States"
                  />

                  <FormField
                    name="state"
                    label="State / Province"
                    value={form.location.state}
                    onChange={(event) =>
                      updateLocation(
                        "state",
                        event.target.value
                      )
                    }
                    maxLength={100}
                    placeholder="e.g. Texas"
                  />

                  <FormField
                    name="city"
                    label="City"
                    required
                    value={form.location.city}
                    onChange={(event) =>
                      updateLocation(
                        "city",
                        event.target.value
                      )
                    }
                    maxLength={100}
                    placeholder="e.g. Dallas"
                  />

                  <FormField
                    name="occupation"
                    label="Occupation"
                    required
                    value={form.occupation}
                    onChange={(event) =>
                      updateField(
                        "occupation",
                        event.target.value
                      )
                    }
                    maxLength={100}
                    placeholder="e.g. Graphic Designer"
                  />
                </div>

                <div className="mt-8 flex items-start gap-3 rounded-xl bg-white/[0.035] p-5">
                  <FaBriefcase className="mt-1 text-brand" />
                  <p className="text-xs leading-6 text-gray-400">
                    We only need general location information
                    at this stage. Do not enter your home
                    address or other private location details.
                  </p>
                </div>
              </div>
            )}

            {/* STEP 2: ABOUT */}
            {step === 2 && (
              <div className="space-y-6">
                <div className={sectionCard}>
                  <div className="mb-6 flex items-center gap-3">
                    <FaHeart className="text-brand" />
                    <h2 className="font-heading text-xl font-bold">
                      Write Your Story
                    </h2>
                  </div>

                  <label
                    htmlFor="profile-bio"
                    className="mb-3 block text-sm font-semibold text-gray-200"
                  >
                    About Me
                    <span className="ml-1 text-brand">*</span>
                  </label>

                  <textarea
                    id="profile-bio"
                    rows={6}
                    maxLength={1000}
                    value={form.bio}
                    onChange={(event) =>
                      updateField("bio", event.target.value)
                    }
                    placeholder="Tell potential matches about your personality, passions, values and what makes you unique..."
                    className={`${inputStyles} min-h-[170px] resize-y leading-7`}
                  />

                  <div className="mt-3 flex justify-between gap-3 text-xs text-gray-500">
                    <span>
                      Be genuine and share what matters to you.
                    </span>

                    <span>
                      {form.bio.length}/1000
                    </span>
                  </div>
                </div>

                <div className={sectionCard}>
                  <div className="mb-6 flex items-center gap-3">
                    <FaGraduationCap className="text-xl text-brand" />
                    <h2 className="font-heading text-xl font-bold">
                      Education
                    </h2>
                  </div>

                  <FormField
                    name="education"
                    label="Education"
                    required
                    value={form.education}
                    onChange={(event) =>
                      updateField(
                        "education",
                        event.target.value
                      )
                    }
                    maxLength={100}
                    placeholder="e.g. Bachelor's Degree"
                  />
                </div>

                <div className={sectionCard}>
                  <div className="mb-6">
                    <h2 className="font-heading text-xl font-bold">
                      What Are You Looking For?
                    </h2>

                    <p className="mt-2 text-sm text-gray-400">
                      Choose the relationship goal that
                      best describes you.
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {RELATIONSHIP_GOALS.map((goal) => {
                      const Icon =
                        goalIcons[goal.icon] ||
                        FaQuestionCircle;

                      const selected =
                        form.relationshipGoal === goal.value;

                      return (
                        <button
                          key={goal.value}
                          type="button"
                          aria-pressed={selected}
                          onClick={() =>
                            updateField(
                              "relationshipGoal",
                              goal.value
                            )
                          }
                          className={`flex items-start gap-4 rounded-2xl border p-5 text-left transition ${selected
                            ? "border-brand bg-brand/10"
                            : "border-white/10 bg-white/[0.025] hover:border-brand/40"
                            }`}
                        >
                          <div
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${selected
                              ? "bg-brand text-white"
                              : "bg-white/5 text-brand-light"
                              }`}
                          >
                            <Icon size={17} />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold">
                              {goal.label}
                            </p>

                            <p className="mt-2 text-xs leading-5 text-gray-400">
                              {goal.description}
                            </p>
                          </div>

                          {selected && (
                            <FaCheck className="text-brand" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: INTERESTS */}
            {step === 3 && (
              <div className={sectionCard}>
                <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-heading text-xl font-bold">
                      Choose Your Interests
                    </h2>

                    <p className="mt-2 text-sm text-gray-400">
                      Select at least 3 and up to 15 interests.
                    </p>
                  </div>

                  <span className="rounded-xl border border-brand/30 bg-brand/10 px-4 py-2 text-xs font-bold text-brand-light">
                    {form.interests.length}/15 Selected
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                  {INTEREST_OPTIONS.map((interest) => {
                    const Icon =
                      interestIcons[interest.icon] || FaStar;

                    const selected =
                      form.interests.includes(interest.name);

                    return (
                      <button
                        key={interest.name}
                        type="button"
                        aria-pressed={selected}
                        onClick={() =>
                          toggleInterest(interest.name)
                        }
                        className={`relative flex min-h-30 flex-col items-center justify-center gap-3 rounded-2xl border p-4 text-center transition duration-200 ${selected
                          ? "border-brand bg-brand/15 text-white"
                          : "border-white/10 bg-white/[0.025] text-gray-400 hover:border-brand/40 hover:text-white"
                          }`}
                      >
                        {selected && (
                          <span className="absolute right-3 top-3 text-brand">
                            <FaCheck size={12} />
                          </span>
                        )}

                        <Icon
                          className={`text-2xl ${selected
                            ? "text-brand-light"
                            : "text-gray-500"
                            }`}
                        />

                        <span className="text-xs font-semibold sm:text-sm">
                          {interest.name}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <p className="mt-6 text-xs leading-6 text-gray-500">
                  Your selections will help personalize
                  future recommendations. Matching
                  algorithms will be implemented in a
                  later development step.
                </p>
              </div>
            )}

            {/* STEP 4: PREFERENCES */}
            {step === 4 && (
              <div className="space-y-6">
                <div className={sectionCard}>
                  <h2 className="font-heading text-xl font-bold">
                    Who Would You Like to Meet?
                  </h2>

                  <p className="mt-3 text-sm text-gray-400">
                    Select one or more preferences.
                  </p>

                  <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {GENDER_OPTIONS.map((option) => {
                      const selected =
                        form.preferences.showMe.includes(
                          option.value
                        );

                      return (
                        <button
                          key={option.value}
                          type="button"
                          aria-pressed={selected}
                          onClick={() =>
                            toggleGenderPreference(option.value)
                          }
                          className={`relative rounded-xl border px-4 py-5 text-sm font-semibold transition ${selected
                            ? "border-brand bg-brand/15 text-white"
                            : "border-white/10 bg-white/[0.025] text-gray-400 hover:border-brand/40"
                            }`}
                        >
                          {selected && (
                            <FaCheck className="absolute right-3 top-3 text-xs text-brand" />
                          )}
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className={sectionCard}>
                  <h2 className="font-heading text-xl font-bold">
                    Preferred Age Range
                  </h2>

                  <p className="mt-2 text-sm text-gray-400">
                    Choose the age range you would like
                    to discover.
                  </p>

                  <div className="mt-7 grid gap-6 sm:grid-cols-2">
                    <FormField
                      name="minAge"
                      label="Minimum Age"
                      required
                      value={form.preferences.minAge}
                      onChange={(event) =>
                        updatePreference(
                          "minAge",
                          Number(event.target.value)
                        )
                      }
                    >
                      <input
                        id="minAge"
                        type="number"
                        min={30}
                        max={100}
                        value={form.preferences.minAge}
                        onChange={(event) =>
                          updatePreference(
                            "minAge",
                            Number(event.target.value)
                          )
                        }
                        className={inputStyles}
                      />
                    </FormField>

                    <FormField
                      name="maxAge"
                      label="Maximum Age"
                      required
                      value={form.preferences.maxAge}
                    >
                      <input
                        id="maxAge"
                        type="number"
                        min={30}
                        max={100}
                        value={form.preferences.maxAge}
                        onChange={(event) =>
                          updatePreference(
                            "maxAge",
                            Number(event.target.value)
                          )
                        }
                        className={inputStyles}
                      />
                    </FormField>
                  </div>

                  <div className="mt-6 rounded-xl bg-brand/10 p-4 text-center text-sm text-brand-light">
                    Showing preference: Ages{" "}
                    <strong>{form.preferences.minAge}</strong>
                    {" – "}
                    <strong>{form.preferences.maxAge}</strong>
                  </div>
                </div>

                <div className={sectionCard}>
                  <div className="flex items-center gap-3">
                    <FaMapMarkerAlt className="text-brand" />
                    <h2 className="font-heading text-xl font-bold">
                      Maximum Distance
                    </h2>
                  </div>

                  <p className="mt-3 text-sm leading-7 text-gray-400">
                    Choose how far away potential matches
                    can be. This will be used when we
                    implement location-based discovery.
                  </p>

                  <div className="mt-8 flex items-center justify-between">
                    <span className="text-sm text-gray-400">
                      Distance
                    </span>

                    <span className="rounded-xl bg-brand/10 px-4 py-2 font-heading text-xl font-bold text-brand-light">

                      {kmToMiles(form.preferences.maxDistanceKm)} miles

                    </span>
                  </div>


                  <input
                    type="range"
                    min="1"
                    max="500"
                    step="1"
                    value={Math.min(
                      500,
                      Math.max(
                        1,
                        kmToMiles(form.preferences.maxDistanceKm)
                      )
                    )}
                    onChange={(event) =>
                      updatePreference(
                        "maxDistanceKm",
                        milesToKm(event.target.value)
                      )
                    }
                    aria-label="Maximum discovery distance in miles"
                    className="mt-6 w-full cursor-pointer accent-brand"
                  />

                  <div className="mt-3 flex justify-between text-xs text-gray-500">
                    <span>1 mile</span>
                    <span>500 miles</span>
                  </div>

                </div>
              </div>
            )}

            {/* STEP 5: PHOTOS */}
            {step === 5 && (
              <div className={sectionCard}>
                <PhotoUploader
                  photos={form.photos}
                  onPhotosChange={handlePhotosChange}
                />
              </div>
            )}

          </div>

          {/* BOTTOM NAVIGATION */}
          <div className="mt-10 border-t border-white/10 pt-7">
            <div className="flex flex-wrap items-center justify-between gap-4">

              <button
                type="button"
                onClick={handleBack}
                disabled={step === 1 || saving}
                className="inline-flex items-center justify-center gap-3 rounded-xl border border-white/15 px-6 py-3.5 text-sm font-semibold text-gray-300 transition hover:border-brand/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
              >
                <FaArrowLeft />
                Previous
              </button>

              {step < 5 ? (
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleNext}
                  className="inline-flex items-center justify-center gap-3 rounded-xl bg-brand px-8 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand/15 transition hover:bg-brand-dark disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <FaSpinner className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      Save & Continue
                      <FaArrowRight />
                    </>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={saving || form.photos.length === 0}
                  onClick={handleFinish}
                  className="inline-flex items-center justify-center gap-3 rounded-xl bg-brand px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand/15 transition hover:bg-brand-dark disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <FaSpinner className="animate-spin" />
                      Completing...
                    </>
                  ) : (
                    <>
                      <FaCheck />
                      Complete My Profile
                    </>
                  )}
                </button>
              )}

            </div>

            <p className="mt-5 text-center text-xs leading-6 text-gray-500">
              Progress is saved when you continue
              or navigate between previously visited steps.
            </p>

            {user?.email && (
              <p className="mt-2 text-center text-xs text-gray-600">
                Signed in as {user.email}
              </p>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}
