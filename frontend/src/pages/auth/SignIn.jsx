
import { useState } from "react";
import {
  Link,
  Navigate,
  useNavigate,
} from "react-router-dom";

import {
  FaHeart,
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaArrowRight,
  FaSpinner,
  FaExclamationCircle,
  FaShieldAlt,
} from "react-icons/fa";

import { useAuth } from "../../context/AuthContext";

const inputClass = `
  w-full rounded-xl border border-white/10
  bg-white/[0.045] px-4 py-3.5
  text-sm text-white placeholder:text-gray-500
  outline-none transition-all duration-200
  focus:border-brand focus:bg-white/[0.065]
  focus:ring-2 focus:ring-brand/10
`;

export default function SignIn() {
  const navigate = useNavigate();

  const {
    user,
    loading: authLoading,
    login,
  } = useAuth();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] =
    useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const updateForm = (name, value) => {
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    setError("");

    if (!form.email.trim() || !form.password) {
      setError("Please enter your email and password.");
      return;
    }

    setSubmitting(true);

    try {
      await login({
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });

      navigate("/dashboard", {
        replace: true,
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to sign in. Please check your credentials."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-[350px] items-center justify-center">
        <FaSpinner className="animate-spin text-3xl text-brand" />
      </div>
    );
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="w-full">
      {/* HEADING */}
      <div className="mb-9">
        <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-brand/20 bg-brand/10 text-brand">
          <FaHeart size={24} />
        </div>

        <span className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand/5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[2px] text-brand-light">
          Welcome to LastLink
        </span>

        <h1 className="mt-5 font-heading text-3xl font-extrabold tracking-tight sm:text-4xl">
          Welcome{" "}
          <span className="text-brand">
            back.
          </span>
        </h1>

        <p className="mt-4 text-sm leading-7 text-gray-400">
          Sign in to your account and continue your
          journey toward meaningful connections.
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

      {/* LOGIN FORM */}
      <form
        onSubmit={handleSubmit}
        className="space-y-6"
      >
        {/* EMAIL */}
        <div>
          <label
            htmlFor="signin-email"
            className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-300"
          >
            <FaEnvelope className="text-brand" />
            Email Address
          </label>

          <input
            id="signin-email"
            type="email"
            autoComplete="email"
            required
            value={form.email}
            onChange={(event) =>
              updateForm("email", event.target.value)
            }
            placeholder="you@example.com"
            className={inputClass}
          />
        </div>

        {/* PASSWORD */}
        <div>
          <label
            htmlFor="signin-password"
            className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-300"
          >
            <FaLock className="text-brand" />
            Password
          </label>

          <div className="relative">
            <input
              id="signin-password"
              type={
                showPassword ? "text" : "password"
              }
              autoComplete="current-password"
              required
              value={form.password}
              onChange={(event) =>
                updateForm(
                  "password",
                  event.target.value
                )
              }
              placeholder="Enter your password"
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
        </div>

        <div className="text-right"><Link to="/forgot-password" className="text-sm font-semibold text-brand-light hover:underline">Forgot password?</Link></div>
        {/* LOGIN BUTTON */}
        <button
          type="submit"
          disabled={submitting}
          className="group flex w-full items-center justify-center gap-3 rounded-xl bg-brand px-6 py-4 text-sm font-bold text-white shadow-lg shadow-brand/20 transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <FaSpinner className="animate-spin" />
              Signing In...
            </>
          ) : (
            <>
              Sign In
              <FaArrowRight className="transition-transform group-hover:translate-x-1" />
            </>
          )}
        </button>

        <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
          <FaShieldAlt className="text-emerald-400" />
          Your session is protected.
        </div>
      </form>

      {/* SIGNUP LINK */}
      <div className="mt-9 border-t border-white/10 pt-7">
        <p className="text-center text-sm text-gray-400">
          New to LastLink?{" "}
          <Link
            to="/signup"
            className="font-bold text-brand hover:text-brand-light"
          >
            Create Free Account
          </Link>
        </p>
      </div>

      <p className="mt-8 text-center text-xs text-gray-600">
        LastLink — Meaningful Connections
      </p>
    </div>
  );
}
