
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaHeart,
  FaArrowLeft,
  FaUser,
  FaEdit,
  FaSave,
  FaTimes,
  FaCamera,
  FaMapMarkerAlt,
  FaBriefcase,
  FaGraduationCap,
  FaCrown,
  FaCheckCircle,
  FaExclamationCircle,
  FaSpinner,
  FaShieldAlt,
  FaLock,
  FaImages,
  FaSlidersH,
  FaRegHeart,
  FaRedoAlt,
} from "react-icons/fa";
import {
  milesToKm,
  kmToMiles,
  formatMiles,
} from "../../utils/distance";

import { useAuth } from "../../context/AuthContext";
import api from "../../api/axios";
import PhotoUploader from "../../components/onboarding/PhotoUploader";
import {
  RELATIONSHIP_GOALS,
  GENDER_OPTIONS,
  INTEREST_OPTIONS,
} from "../../constants/onboarding";

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#1b1524] px-4 py-3 text-sm text-white outline-none focus:border-brand";

const cardClass =
  "rounded-2xl border border-white/10 bg-[#211a2c] p-5 sm:p-7";

function mapForm(profile) {
  return {
    displayName: profile?.displayName || "",
    bio: profile?.bio || "",
    occupation: profile?.occupation || "",
    education: profile?.education || "",
    relationshipGoal: profile?.relationshipGoal || "",
    location: {
      city: profile?.location?.city || "",
      state: profile?.location?.state || "",
      country: profile?.location?.country || "",
    },
    interests: [...(profile?.interests || [])],
    preferences: {
      minAge: Math.max(30, profile?.preferences?.minAge ?? 30),
      maxAge: Math.max(30, profile?.preferences?.maxAge ?? 50),
      maxDistanceKm:
        profile?.preferences?.maxDistanceKm ?? 100,
      showMe: [
        ...(profile?.preferences?.showMe || []),
      ],
    },
    visibility: {
      showAge: profile?.visibility?.showAge ?? true,
      showCity: profile?.visibility?.showCity ?? true,
    },
  };
}

const ageFromDate = (date) => {
  if (!date) return null;
  const birth = new Date(date);
  if (Number.isNaN(birth.getTime())) return null;

  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();

  const birthdayPassed =
    now.getMonth() > birth.getMonth() ||
    (now.getMonth() === birth.getMonth() &&
      now.getDate() >= birth.getDate());

  if (!birthdayPassed) age--;
  return age;
};

function Field({ label, value, onChange, ...props }) {
  return (
    <label className="block space-y-2">
      <span className="text-xs font-semibold text-gray-400">
        {label}
      </span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={inputClass}
        {...props}
      />
    </label>
  );
}

export default function MyProfile() {
  const { user } = useAuth();

  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState(null);

  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [photoBusy, setPhotoBusy] = useState(false);

  const loadProfile = async () => {
    setLoading(true);
    setError("");

    try {
      const { data } = await api.get("/profile/me");
      setProfile(data.profile);
      setForm(mapForm(data.profile));
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load your profile."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    api.get("/profile/me")
      .then(({ data }) => {
        if (!active) return;
        setProfile(data.profile);
        setForm(mapForm(data.profile));
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err.response?.data?.message ||
          "Unable to load your profile."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const update = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const updateNested = (group, key, value) => {
    setForm((prev) => ({
      ...prev,
      [group]: {
        ...prev[group],
        [key]: value,
      },
    }));
  };

  const toggleInterest = (name) => {
    setForm((prev) => {
      const current = prev.interests;
      const selected = current.includes(name);

      if (!selected && current.length >= 15) {
        setError("You can select up to 15 interests.");
        return prev;
      }

      return {
        ...prev,
        interests: selected
          ? current.filter((value) => value !== name)
          : [...current, name],
      };
    });
  };

  const togglePreference = (value) => {
    setForm((prev) => {
      const current = prev.preferences.showMe;

      return {
        ...prev,
        preferences: {
          ...prev.preferences,
          showMe: current.includes(value)
            ? current.filter((item) => item !== value)
            : [...current, value],
        },
      };
    });
  };

  const saveProfile = async () => {
    setError("");
    setSuccess("");

    if (form.displayName.trim().length < 2) {
      return setError("Display name must be at least 2 characters.");
    }

    if (
      !form.bio.trim() ||
      !form.occupation.trim() ||
      !form.education.trim() ||
      !form.location.city.trim() ||
      !form.location.country.trim() ||
      !form.relationshipGoal
    ) {
      return setError("Please complete all required profile details.");
    }

    if (form.interests.length < 3) {
      return setError("Select at least three interests.");
    }

    const pref = form.preferences;

    if (
      pref.minAge < 30 ||
      pref.maxAge > 100 ||
      pref.minAge > pref.maxAge ||
      pref.maxDistanceKm < 1 ||
      pref.maxDistanceKm > 500 ||
      !pref.showMe.length
    ) {
      return setError("Please choose valid dating preferences.");
    }

    setSaving(true);

    try {
      const payload = {
        displayName: form.displayName.trim(),
        bio: form.bio.trim(),
        occupation: form.occupation.trim(),
        education: form.education.trim(),
        relationshipGoal: form.relationshipGoal,
        location: {
          city: form.location.city.trim(),
          state: form.location.state.trim(),
          country: form.location.country.trim(),
        },
        interests: form.interests,
        preferences: {
          minAge: Number(pref.minAge),
          maxAge: Number(pref.maxAge),
          maxDistanceKm: Number(pref.maxDistanceKm),
          showMe: pref.showMe,
        },
        visibility: form.visibility,
      };

      const { data } = await api.patch(
        "/profile/me",
        payload
      );

      setProfile(data.profile);
      setForm(mapForm(data.profile));
      setEditing(false);
      setSuccess("Your profile has been saved successfully.");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to save profile changes."
      );
    } finally {
      setSaving(false);
    }
  };

  const handlePhotosChange = (photos, completionPercentage) => {
    setProfile((prev) => ({
      ...prev,
      photos,
      completionPercentage:
        completionPercentage ?? prev.completionPercentage,
    }));
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center gap-3 bg-dark text-white">
        <FaSpinner className="animate-spin text-2xl text-brand" />
        Loading your profile...
      </div>
    );
  }

  if (!profile || !form) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-5 bg-dark px-5 text-center text-white">
        <h1 className="font-heading text-2xl font-bold">
          Profile unavailable
        </h1>
        <p role="alert" className="text-sm text-red-300">
          {error || "No profile was found."}
        </p>
        <button
          onClick={loadProfile}
          className="flex items-center gap-2 rounded-xl bg-brand px-6 py-3 font-semibold"
        >
          <FaRedoAlt /> Try Again
        </button>
      </main>
    );
  }

  const photos = profile.photos || [];
  const mainPhoto =
    photos.find((item) => item.isPrimary) || photos[0];

  const completion = profile.completionPercentage || 0;
  const age = ageFromDate(user?.dateOfBirth);

  const goalLabel =
    RELATIONSHIP_GOALS.find(
      (goal) => goal.value === profile.relationshipGoal
    )?.label || "Not selected";

  const locationText = [
    profile.location?.city,
    profile.location?.state,
    profile.location?.country,
  ].filter(Boolean).join(", ");

  return (
    <div className="min-h-screen bg-dark text-white">
      {/* TOP NAVIGATION */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#17111f]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link
            to="/dashboard"
            className="flex items-center gap-2 font-heading text-xl font-extrabold"
          >
            <FaHeart className="text-brand" />
            Last<span className="-ml-2 text-brand">Link</span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              to="/dashboard"
              className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-xs text-gray-300 hover:bg-white/5"
            >
              <FaArrowLeft />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>

            <span className="rounded-full bg-brand/10 px-3 py-2 text-xs font-semibold capitalize text-brand-light">
              {user?.membership?.plan || "free"} Member
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-7 px-5 py-8 sm:px-8">

        {/* HEADER */}
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-widest text-brand-light">
              Member Profile
            </p>
            <h1 className="font-heading text-3xl font-bold">
              My Profile
            </h1>
            <p className="mt-2 text-sm text-gray-400">
              Manage how your LastLink profile appears.
            </p>
          </div>

          {!editing ? (
            <button
              onClick={() => {
                setError("");
                setSuccess("");
                setEditing(true);
              }}
              className="flex items-center gap-3 rounded-xl bg-brand px-5 py-3 text-sm font-semibold hover:bg-brand-dark"
            >
              <FaEdit /> Edit Profile
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                disabled={saving}
                onClick={() => {
                  setForm(mapForm(profile));
                  setEditing(false);
                  setError("");
                }}
                className="flex items-center gap-2 rounded-xl border border-white/15 px-4 py-3 text-sm"
              >
                <FaTimes /> Cancel
              </button>

              <button
                disabled={saving}
                onClick={saveProfile}
                className="flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-semibold disabled:opacity-50"
              >
                {saving ? <FaSpinner className="animate-spin" /> : <FaSave />}
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          )}
        </div>

        {error && (
          <p role="alert" className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
            <FaExclamationCircle className="mr-2 inline" />
            {error}
          </p>
        )}

        {success && (
          <p role="status" className="rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-sm text-green-300">
            <FaCheckCircle className="mr-2 inline" />
            {success}
          </p>
        )}

        {/* HERO / PROFILE COVER */}
        <section className="overflow-hidden rounded-3xl border border-white/10 bg-[#211a2c]">
          <div className="relative h-40 overflow-hidden bg-gradient-to-r from-[#622d53] via-[#3c244f] to-[#241936] sm:h-52">
            <div className="absolute -right-12 -top-24 h-80 w-80 rounded-full bg-brand/25 blur-[70px]" />
            <div className="absolute left-1/4 top-8 h-52 w-52 rounded-full bg-purple-500/20 blur-[60px]" />
          </div>

          <div className="relative px-6 pb-8 sm:px-9">
            <div className="-mt-16 flex flex-col gap-5 sm:flex-row sm:items-end">
              <div className="relative h-32 w-32 shrink-0 overflow-hidden rounded-2xl border-4 border-[#211a2c] bg-brand/20 shadow-xl sm:h-38 sm:w-38">
                {mainPhoto ? (
                  <img
                    src={mainPhoto.url}
                    alt="Main profile"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <FaUser className="text-5xl text-brand-light" />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1 sm:pb-2">
                <h2 className="font-heading text-2xl font-bold sm:text-3xl">
                  {profile.displayName || user?.name}
                  {age && profile.visibility?.showAge && (
                    <span className="font-normal text-gray-400">
                      , {age}
                    </span>
                  )}
                </h2>

                {locationText && (
                  <p className="mt-2 flex items-center gap-2 text-sm text-gray-400">
                    <FaMapMarkerAlt className="text-brand" />
                    {locationText}
                  </p>
                )}
              </div>

              <span className="rounded-full border border-yellow-500/20 bg-yellow-500/10 px-4 py-2 text-xs font-semibold capitalize text-yellow-200">
                <FaShieldAlt className="mr-2 inline" />
                {profile.moderationStatus || "pending"} Review
              </span>
            </div>
          </div>
        </section>

        {/* STATS */}
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            {
              icon: FaCheckCircle,
              label: "Profile Completion",
              value: `${completion}%`,
            },
            {
              icon: FaImages,
              label: "Profile Photos",
              value: `${photos.length}/6`,
            },
            {
              icon: FaCrown,
              label: "Membership",
              value: user?.membership?.plan || "free",
            },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className={cardClass}>
                <Icon className="mb-4 text-xl text-brand" />
                <p className="text-xs text-gray-400">{stat.label}</p>
                <p className="mt-2 font-heading text-2xl font-bold capitalize">
                  {stat.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* DETAILS */}
        <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">

          <div className="space-y-6">
            <section className={cardClass}>
              <h3 className="mb-6 flex items-center gap-3 font-heading text-xl font-bold">
                <FaUser className="text-brand" />
                About Me
              </h3>

              {editing ? (
                <div className="space-y-5">
                  <Field
                    label="Display Name"
                    value={form.displayName}
                    maxLength={60}
                    onChange={(v) => update("displayName", v)}
                  />

                  <label className="block space-y-2">
                    <span className="text-xs font-semibold text-gray-400">
                      Biography
                    </span>
                    <textarea
                      rows={5}
                      maxLength={1000}
                      value={form.bio}
                      onChange={(e) => update("bio", e.target.value)}
                      className={`${inputClass} resize-y`}
                    />
                  </label>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field
                      label="Occupation"
                      value={form.occupation}
                      maxLength={100}
                      onChange={(v) => update("occupation", v)}
                    />
                    <Field
                      label="Education"
                      value={form.education}
                      maxLength={100}
                      onChange={(v) => update("education", v)}
                    />
                    <Field
                      label="City"
                      value={form.location.city}
                      maxLength={100}
                      onChange={(v) => updateNested("location", "city", v)}
                    />
                    <Field
                      label="State / Province"
                      value={form.location.state}
                      maxLength={100}
                      onChange={(v) => updateNested("location", "state", v)}
                    />
                    <Field
                      label="Country"
                      value={form.location.country}
                      maxLength={100}
                      onChange={(v) => updateNested("location", "country", v)}
                    />
                  </div>

                  <label className="block space-y-2">
                    <span className="text-xs font-semibold text-gray-400">
                      Relationship Goal
                    </span>
                    <select
                      value={form.relationshipGoal}
                      onChange={(e) => update("relationshipGoal", e.target.value)}
                      className={inputClass}
                    >
                      <option value="">Select goal</option>
                      {RELATIONSHIP_GOALS.map((goal) => (
                        <option key={goal.value} value={goal.value}>
                          {goal.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              ) : (
                <>
                  <p className="whitespace-pre-line text-sm leading-8 text-gray-300">
                    {profile.bio || "No biography added yet."}
                  </p>

                  <div className="mt-7 grid gap-4 sm:grid-cols-2">
                    <div className="flex items-start gap-3 text-sm">
                      <FaBriefcase className="mt-1 text-brand" />
                      <div>
                        <p className="text-xs text-gray-500">Occupation</p>
                        <p className="mt-1">{profile.occupation || "Not provided"}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 text-sm">
                      <FaGraduationCap className="mt-1 text-brand" />
                      <div>
                        <p className="text-xs text-gray-500">Education</p>
                        <p className="mt-1">{profile.education || "Not provided"}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 text-sm">
                      <FaRegHeart className="mt-1 text-brand" />
                      <div>
                        <p className="text-xs text-gray-500">Relationship Goal</p>
                        <p className="mt-1">{goalLabel}</p>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </section>

            {/* INTERESTS */}
            <section className={cardClass}>
              <h3 className="mb-5 flex items-center gap-3 font-heading text-xl font-bold">
                <FaHeart className="text-brand" />
                My Interests
              </h3>

              {editing ? (
                <>
                  <p className="mb-4 text-xs text-gray-400">
                    Select between 3 and 15 interests.
                    Currently selected: {form.interests.length}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {INTEREST_OPTIONS.map(({ name }) => {
                      const selected = form.interests.includes(name);

                      return (
                        <button
                          type="button"
                          key={name}
                          aria-pressed={selected}
                          onClick={() => toggleInterest(name)}
                          className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${selected
                            ? "border-brand bg-brand/20 text-brand-light"
                            : "border-white/10 bg-white/5 text-gray-400 hover:border-brand/40"
                            }`}
                        >
                          {selected && <FaCheckCircle className="mr-2 inline" />}
                          {name}
                        </button>
                      );
                    })}
                  </div>
                </>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {(profile.interests || []).map((interest) => (
                    <span
                      key={interest}
                      className="rounded-full border border-brand/20 bg-brand/10 px-4 py-2 text-xs font-semibold text-brand-light"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              )}
            </section>

            {/* PHOTOS */}
            <section className={cardClass}>
              <h3 className="mb-5 flex items-center gap-3 font-heading text-xl font-bold">
                <FaCamera className="text-brand" />
                My Photos
              </h3>

              {editing ? (
                <PhotoUploader
                  photos={photos}
                  onPhotosChange={handlePhotosChange}
                />
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {photos.map((photo) => (
                    <div
                      key={photo._id}
                      className="relative aspect-[4/5] overflow-hidden rounded-xl bg-white/5"
                    >
                      <img
                        src={photo.url}
                        alt="Profile gallery"
                        className="h-full w-full object-cover"
                      />
                      {photo.isPrimary && (
                        <span className="absolute left-2 top-2 rounded-full bg-brand px-3 py-1 text-[10px] font-bold">
                          Primary
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* RIGHT COLUMN */}
          <div className="space-y-6">
            <section className={cardClass}>
              <h3 className="mb-6 flex items-center gap-3 font-heading text-xl font-bold">
                <FaSlidersH className="text-brand" />
                Dating Preferences
              </h3>

              {editing ? (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 gap-3">
                    <Field
                      label="Minimum Age"
                      type="number"
                      min={30}
                      max={100}
                      value={form.preferences.minAge}
                      onChange={(v) =>
                        updateNested("preferences", "minAge", Number(v))
                      }
                    />
                    <Field
                      label="Maximum Age"
                      type="number"
                      min={30}
                      max={100}
                      value={form.preferences.maxAge}
                      onChange={(v) =>
                        updateNested("preferences", "maxAge", Number(v))
                      }
                    />
                  </div>


                  <Field
                    label="Maximum Distance (miles)"
                    type="number"
                    min={1}
                    max={500}
                    value={kmToMiles(
                      form.preferences.maxDistanceKm
                    )}
                    onChange={(value) =>
                      updateNested(
                        "preferences",
                        "maxDistanceKm",
                        milesToKm(value)
                      )
                    }
                  />


                  <p className="text-xs font-semibold text-gray-400">
                    Show Me
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {GENDER_OPTIONS.map((option) => (
                      <button
                        type="button"
                        key={option.value}
                        aria-pressed={form.preferences.showMe.includes(option.value)}
                        onClick={() => togglePreference(option.value)}
                        className={`rounded-xl border px-3 py-2 text-xs ${form.preferences.showMe.includes(option.value)
                          ? "border-brand bg-brand/15 text-white"
                          : "border-white/10 text-gray-400"
                          }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-5 text-sm">
                  <div>
                    <p className="text-xs text-gray-500">Preferred Ages</p>
                    <p className="mt-2 font-semibold">
                      {profile.preferences?.minAge} – {profile.preferences?.maxAge}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Maximum Distance</p>
                    <p className="mt-2 font-semibold">
                      {formatMiles(
                        profile.preferences?.maxDistanceKm ?? 161
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Interested In</p>
                    <p className="mt-2 font-semibold">
                      {(profile.preferences?.showMe || [])
                        .map((value) =>
                          GENDER_OPTIONS.find((g) => g.value === value)?.label || value
                        )
                        .join(", ") || "Not selected"}
                    </p>
                  </div>
                </div>
              )}
            </section>

            {/* PRIVACY */}
            <section className={cardClass}>
              <h3 className="mb-5 flex items-center gap-3 font-heading text-xl font-bold">
                <FaLock className="text-brand" />
                Privacy Settings
              </h3>

              {[
                { key: "showAge", label: "Show my age" },
                { key: "showCity", label: "Show my city" },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex items-center justify-between gap-4 border-b border-white/10 py-4 last:border-0"
                >
                  <span className="text-sm text-gray-300">
                    {item.label}
                  </span>

                  <input
                    type="checkbox"
                    checked={
                      editing
                        ? form.visibility[item.key]
                        : profile.visibility?.[item.key] ?? true
                    }
                    disabled={!editing}
                    onChange={(e) =>
                      updateNested("visibility", item.key, e.target.checked)
                    }
                    className="h-4 w-4 accent-brand"
                  />
                </label>
              ))}

              <p className="mt-4 text-xs leading-6 text-gray-500">
                These settings will be applied when we
                build the member discovery system.
              </p>
            </section>

            {/* MEMBERSHIP */}
            <section className="rounded-2xl border border-yellow-500/20 bg-gradient-to-br from-[#382719] to-[#241b2b] p-7">
              <FaCrown className="mb-4 text-3xl text-yellow-400" />
              <h3 className="font-heading text-xl font-bold">
                LastLink Premium
              </h3>
              <p className="mt-3 text-sm leading-7 text-gray-400">
                More profile visibility and advanced
                features will become available with
                future premium subscriptions.
              </p>
              <span className="mt-5 inline-flex rounded-lg border border-yellow-500/20 px-4 py-2 text-xs text-yellow-200">
                Coming Soon
              </span>
            </section>
          </div>
        </div>

        {editing && (
          <div className="sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand/30 bg-[#211a2c]/95 p-4 shadow-2xl backdrop-blur">
            <span className="text-sm text-gray-400">
              Save changes to update your MongoDB profile.
            </span>
            <button
              disabled={saving}
              onClick={saveProfile}
              className="flex items-center gap-2 rounded-xl bg-brand px-6 py-3 text-sm font-semibold disabled:opacity-50"
            >
              <FaSave />
              {saving ? "Saving..." : "Save Profile"}
            </button>
          </div>
        )}

        <footer className="border-t border-white/10 py-7 text-center text-xs text-gray-500">
          © {new Date().getFullYear()} LastLink
        </footer>
      </main>
    </div>
  );
}
