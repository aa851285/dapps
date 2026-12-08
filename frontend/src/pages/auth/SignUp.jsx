
import { useState } from "react";
import {
  Link,
  Navigate,
  useNavigate,
} from "react-router-dom";

import {
  FaHeart,
  FaUser,
  FaEnvelope,
  FaCalendarAlt,
  FaEye,
  FaEyeSlash,
  FaCheck,
  FaArrowRight,
  FaShieldAlt,
  FaLock,
  FaSpinner,
  FaExclamationCircle,
  FaUserFriends,
} from "react-icons/fa";

import { useAuth } from "../../context/AuthContext";

const GENDER_OPTIONS = [
  { value: "man", label: "Man" },
  { value: "woman", label: "Woman" },
  { value: "nonbinary", label: "Nonbinary" },
  { value: "other", label: "Other" },
];

const inputClass = `
  w-full rounded-xl border border-white/10
  bg-white/[0.045] px-4 py-3.5
  text-sm text-white placeholder:text-gray-500
  outline-none transition-all duration-200
  focus:border-brand focus:bg-white/[0.065]
  focus:ring-2 focus:ring-brand/10
`;

const labelClass =
  "mb-2 flex items-center gap-2 text-sm font-semibold text-gray-300";

const getMaxBirthDate = () => {
  const now = new Date();

  const cutoff = new Date(
    now.getFullYear() - 21,
    now.getMonth(),
    now.getDate()
  );

  const year = cutoff.getFullYear();
  const month = String(
    cutoff.getMonth() + 1
  ).padStart(2, "0");
  const day = String(
    cutoff.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const isAtLeast21 = (dateString) => {
  if (!dateString) return false;

  const birth = new Date(`${dateString}T00:00:00Z`);
  const today = new Date();

  if (Number.isNaN(birth.getTime())) {
    return false;
  }

  const cutoff = new Date(
    Date.UTC(
      today.getUTCFullYear() - 21,
      today.getUTCMonth(),
      today.getUTCDate()
    )
  );

  return birth <= cutoff;
};

const getPasswordStrength = (password) => {
  let score = 0;

  if (password.length >= 10) score++;
  if (password.length >= 14) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 2) {
    return {
      label: "Weak",
      width: "w-1/4",
      color: "bg-red-500",
      text: "text-red-400",
    };
  }

  if (score <= 4) {
    return {
      label: "Medium",
      width: "w-2/3",
      color: "bg-yellow-400",
      text: "text-yellow-400",
    };
  }

  return {
    label: "Strong",
    width: "w-full",
    color: "bg-emerald-400",
    text: "text-emerald-400",
  };
};

export default function SignUp() {
  const navigate = useNavigate();

  const {
    user,
    loading: authLoading,
    register,
  } = useAuth();

  const [form, setForm] = useState({
    name: "",
    email: "",
    dateOfBirth: "",
    gender: "",
    interestedIn: [],
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);

  const [
    showConfirmPassword,
    setShowConfirmPassword,
  ] = useState(false);

  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const passwordStrength = getPasswordStrength(
    form.password
  );

  const updateForm = (name, value) => {
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");

    setFieldErrors((previous) => ({
      ...previous,
      [name]: "",
    }));
  };

  const toggleInterest = (value) => {
    setForm((previous) => {
      const selected = previous.interestedIn.includes(
        value
      );

      return {
        ...previous,
        interestedIn: selected
          ? previous.interestedIn.filter(
            (item) => item !== value
          )
          : [...previous.interestedIn, value],
      };
    });

    setError("");
    setFieldErrors((previous) => ({
      ...previous,
      interestedIn: "",
    }));
  };

  const validateForm = () => {
    const errors = {};

    const name = form.name.trim();
    const email = form.email.trim();

    if (name.length < 2 || name.length > 60) {
      errors.name =
        "Please enter a name between 2 and 60 characters.";
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      errors.email = "Please enter a valid email address.";
    }

    if (!form.dateOfBirth) {
      errors.dateOfBirth = "Please select your date of birth.";
    } else if (!isAtLeast21(form.dateOfBirth)) {
      errors.dateOfBirth =
        "You must be at least 21 years old to join LastLink.";
    }

    if (!form.gender) {
      errors.gender = "Please select your gender.";
    }

    if (!form.interestedIn.length) {
      errors.interestedIn =
        "Please select at least one dating preference.";
    }

    if (form.password.length < 10) {
      errors.password =
        "Your password must be at least 10 characters.";
    } else if (form.password.length > 128) {
      errors.password =
        "Your password cannot exceed 128 characters.";
    }

    if (!form.confirmPassword) {
      errors.confirmPassword =
        "Please confirm your password.";
    } else if (
      form.password !== form.confirmPassword
    ) {
      errors.confirmPassword = "Passwords do not match.";
    }

    if (!acceptedTerms) {
      errors.terms =
        "You must accept the Terms and Privacy Policy.";
    }

    setFieldErrors(errors);

    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    setError("");

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        dateOfBirth: form.dateOfBirth,
        gender: form.gender,
        interestedIn: form.interestedIn,
        password: form.password,
      };

      await register(payload);

      navigate("/onboarding", {
        replace: true,
      });
    } catch (err) {
      const message =
        err.response?.data?.message ||
        "Unable to create your account. Please try again.";

      setError(message);

      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <FaSpinner className="animate-spin text-3xl text-brand" />
      </div>
    );
  }

  if (user) {
    return (
      <Navigate
        to="/onboarding"
        replace
      />
    );
  }

  return (
    <div className="w-full">

      {/* PAGE HEADING */}
      <div className="mb-8">

        <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-brand/20 bg-brand/10 text-brand shadow-lg shadow-brand/5">
          <FaHeart size={24} />
        </div>

        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand/5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[2px] text-brand-light">
          <FaUserFriends />
          Join Our Community
        </div>

        <h1 className="font-heading text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">
          Create your{" "}
          <span className="text-brand">
            account.
          </span>
        </h1>

        <p className="mt-4 text-sm leading-7 text-gray-400">
          Join LastLink for free and take the first
          step toward meaningful connections.
        </p>

      </div>

      {/* ERROR */}
      {error && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-xl border border-red-500/25 bg-red-500/10 p-4 text-sm leading-6 text-red-300"
        >
          <FaExclamationCircle className="mt-1 shrink-0" />

          <span>{error}</span>
        </div>
      )}

      {/* REGISTRATION FORM */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-6"
      >

        {/* NAME */}
        <div>
          <label
            htmlFor="signup-name"
            className={labelClass}
          >
            <FaUser className="text-brand" />
            Full Name
            <span className="text-brand">*</span>
          </label>

          <input
            id="signup-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={60}
            value={form.name}
            onChange={(event) =>
              updateForm("name", event.target.value)
            }
            placeholder="Enter your full name"
            aria-invalid={Boolean(fieldErrors.name)}
            className={`${inputClass} ${fieldErrors.name
                ? "border-red-500/60"
                : ""
              }`}
          />

          {fieldErrors.name && (
            <p
              role="alert"
              className="mt-2 text-xs text-red-400"
            >
              {fieldErrors.name}
            </p>
          )}
        </div>

        {/* EMAIL */}
        <div>
          <label
            htmlFor="signup-email"
            className={labelClass}
          >
            <FaEnvelope className="text-brand" />
            Email Address
            <span className="text-brand">*</span>
          </label>

          <input
            id="signup-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={form.email}
            onChange={(event) =>
              updateForm("email", event.target.value)
            }
            placeholder="you@example.com"
            aria-invalid={Boolean(fieldErrors.email)}
            className={`${inputClass} ${fieldErrors.email
                ? "border-red-500/60"
                : ""
              }`}
          />

          {fieldErrors.email && (
            <p
              role="alert"
              className="mt-2 text-xs text-red-400"
            >
              {fieldErrors.email}
            </p>
          )}
        </div>

        {/* DATE OF BIRTH */}
        <div>
          <label
            htmlFor="signup-dob"
            className={labelClass}
          >
            <FaCalendarAlt className="text-brand" />
            Date of Birth
            <span className="text-brand">*</span>
          </label>

          <input
            id="signup-dob"
            name="dateOfBirth"
            type="date"
            required
            max={getMaxBirthDate()}
            value={form.dateOfBirth}
            onChange={(event) =>
              updateForm(
                "dateOfBirth",
                event.target.value
              )
            }
            aria-invalid={Boolean(fieldErrors.dateOfBirth)}
            className={`${inputClass} [color-scheme:dark]`}
          />

          <p className="mt-2 text-xs leading-5 text-gray-500">
            <FaShieldAlt className="mr-1 inline text-brand" />
            LastLink is exclusively for adults aged 21
            and older.
          </p>

          {fieldErrors.dateOfBirth && (
            <p
              role="alert"
              className="mt-2 text-xs text-red-400"
            >
              {fieldErrors.dateOfBirth}
            </p>
          )}
        </div>

        {/* GENDER */}
        <div>
          <label
            htmlFor="signup-gender"
            className={labelClass}
          >
            <FaUser className="text-brand" />
            I Identify As
            <span className="text-brand">*</span>
          </label>

          <select
            id="signup-gender"
            name="gender"
            required
            value={form.gender}
            onChange={(event) =>
              updateForm("gender", event.target.value)
            }
            aria-invalid={Boolean(fieldErrors.gender)}
            className={`${inputClass} [color-scheme:dark]`}
          >
            <option value="">
              Select your gender
            </option>

            {GENDER_OPTIONS.map((option) => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </select>

          {fieldErrors.gender && (
            <p
              role="alert"
              className="mt-2 text-xs text-red-400"
            >
              {fieldErrors.gender}
            </p>
          )}
        </div>

        {/* DATING PREFERENCES */}
        <fieldset>
          <legend className={labelClass}>
            <FaHeart className="text-brand" />
            I'm Interested In
            <span className="text-brand">*</span>
          </legend>

          <p className="mb-4 text-xs leading-6 text-gray-500">
            Choose one or more options. You can
            update your preferences later.
          </p>

          <div className="grid grid-cols-2 gap-3">
            {GENDER_OPTIONS.map((option) => {
              const selected =
                form.interestedIn.includes(option.value);

              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() =>
                    toggleInterest(option.value)
                  }
                  className={`relative flex items-center justify-center gap-2 rounded-xl border px-3 py-3.5 text-sm font-semibold transition-all ${selected
                      ? "border-brand bg-brand/15 text-white shadow-sm shadow-brand/10"
                      : "border-white/10 bg-white/[0.035] text-gray-400 hover:border-brand/40 hover:text-white"
                    }`}
                >
                  {selected && (
                    <FaCheck className="text-xs text-brand-light" />
                  )}

                  {option.label}
                </button>
              );
            })}
          </div>

          {fieldErrors.interestedIn && (
            <p
              role="alert"
              className="mt-3 text-xs text-red-400"
            >
              {fieldErrors.interestedIn}
            </p>
          )}
        </fieldset>

        {/* PASSWORD */}
        <div>
          <label
            htmlFor="signup-password"
            className={labelClass}
          >
            <FaLock className="text-brand" />
            Create Password
            <span className="text-brand">*</span>
          </label>

          <div className="relative">
            <input
              id="signup-password"
              name="password"
              type={
                showPassword
                  ? "text"
                  : "password"
              }
              autoComplete="new-password"
              required
              minLength={10}
              maxLength={128}
              value={form.password}
              onChange={(event) =>
                updateForm(
                  "password",
                  event.target.value
                )
              }
              placeholder="At least 10 characters"
              aria-invalid={Boolean(fieldErrors.password)}
              className={`${inputClass} pr-12`}
            />

            <button
              type="button"
              aria-label={
                showPassword
                  ? "Hide password"
                  : "Show password"
              }
              onClick={() =>
                setShowPassword(!showPassword)
              }
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-brand"
            >
              {showPassword ? (
                <FaEyeSlash />
              ) : (
                <FaEye />
              )}
            </button>
          </div>

          {/* PASSWORD STRENGTH */}
          {form.password.length > 0 && (
            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="text-gray-500">
                  Password strength
                </span>

                <span
                  className={`font-semibold ${passwordStrength.text}`}
                >
                  {passwordStrength.label}
                </span>
              </div>

              <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${passwordStrength.width} ${passwordStrength.color}`}
                />
              </div>
            </div>
          )}

          <p className="mt-3 text-xs leading-5 text-gray-500">
            Use at least 10 characters. A longer,
            unique password is recommended.
          </p>

          {fieldErrors.password && (
            <p
              role="alert"
              className="mt-2 text-xs text-red-400"
            >
              {fieldErrors.password}
            </p>
          )}
        </div>

        {/* CONFIRM PASSWORD */}
        <div>
          <label
            htmlFor="signup-confirm-password"
            className={labelClass}
          >
            <FaLock className="text-brand" />
            Confirm Password
            <span className="text-brand">*</span>
          </label>

          <div className="relative">
            <input
              id="signup-confirm-password"
              name="confirmPassword"
              type={
                showConfirmPassword
                  ? "text"
                  : "password"
              }
              autoComplete="new-password"
              required
              value={form.confirmPassword}
              onChange={(event) =>
                updateForm(
                  "confirmPassword",
                  event.target.value
                )
              }
              placeholder="Re-enter your password"
              aria-invalid={Boolean(
                fieldErrors.confirmPassword
              )}
              className={`${inputClass} pr-12`}
            />

            <button
              type="button"
              aria-label={
                showConfirmPassword
                  ? "Hide confirm password"
                  : "Show confirm password"
              }
              onClick={() =>
                setShowConfirmPassword(
                  !showConfirmPassword
                )
              }
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-brand"
            >
              {showConfirmPassword ? (
                <FaEyeSlash />
              ) : (
                <FaEye />
              )}
            </button>
          </div>

          {form.confirmPassword &&
            form.password === form.confirmPassword && (
              <div className="mt-2 flex items-center gap-2 text-xs text-emerald-400">
                <FaCheck />
                Passwords match
              </div>
            )}

          {fieldErrors.confirmPassword && (
            <p
              role="alert"
              className="mt-2 text-xs text-red-400"
            >
              {fieldErrors.confirmPassword}
            </p>
          )}
        </div>

        {/* TERMS */}

        <div className="rounded-xl border border-white/10 bg-white/[0.025] p-4">
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              required
              checked={acceptedTerms}
              onChange={(event) => {
                setAcceptedTerms(event.target.checked);
                setFieldErrors((previous) => ({
                  ...previous,
                  terms: "",
                }));
              }}
              className="mt-1 h-4 w-4 shrink-0 accent-brand"
            />

            <span className="text-xs leading-6 text-gray-400">
              I confirm that I am at least 21 years old,
              and I agree to LastLink's{" "}
              <Link
                to="/legal/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-brand-light underline underline-offset-2 hover:text-white"
              >
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link
                to="/legal/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-brand-light underline underline-offset-2 hover:text-white"
              >
                Privacy Policy
              </Link>.
            </span>
          </label>

          {fieldErrors.terms && (
            <p role="alert" className="mt-3 text-xs text-red-400">
              {fieldErrors.terms}
            </p>
          )}
        </div>


        {/* SUBMIT */}
        <button
          type="submit"
          disabled={submitting}
          className="group flex w-full items-center justify-center gap-3 rounded-xl bg-brand px-6 py-4 text-sm font-bold text-white shadow-lg shadow-brand/20 transition-all duration-200 hover:bg-brand-dark hover:shadow-brand/30 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <FaSpinner className="animate-spin" />
              Creating Your Account...
            </>
          ) : (
            <>
              Create Free Account
              <FaArrowRight className="transition-transform group-hover:translate-x-1" />
            </>
          )}
        </button>

        {/* FREE PLAN */}
        <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
          <FaShieldAlt className="text-emerald-400" />
          Free registration. No payment details required.
        </div>

      </form>

      {/* LOGIN LINK */}
      <div className="mt-8 border-t border-white/10 pt-7">
        <p className="text-center text-sm text-gray-400">
          Already have a LastLink account?{" "}
          <Link
            to="/signin"
            className="font-bold text-brand transition hover:text-brand-light"
          >
            Sign In
          </Link>
        </p>
      </div>

      {/* FOOTER */}
      <div className="mt-8 flex items-center justify-center gap-2 text-xs text-gray-600">
        <FaHeart className="text-brand" />
        LastLink — Meaningful Connections
      </div>

    </div>
  );
}
