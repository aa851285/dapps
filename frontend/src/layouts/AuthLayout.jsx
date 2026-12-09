
import { Link, Outlet } from "react-router-dom";

import {
  FaHeart,
  FaShieldAlt,
  FaCheckCircle,
  FaUserFriends,
  FaLock,
} from "react-icons/fa";
import { Logo } from "../assets";

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-dark text-white lg:grid lg:grid-cols-2">

      {/* LEFT BRAND SECTION */}
      <aside className="relative hidden min-h-screen flex-col justify-between overflow-hidden border-r border-white/10 bg-[#1b1024] p-10 lg:flex xl:p-16">

        {/* BACKGROUND EFFECTS */}
        <div className="pointer-events-none absolute -left-32 top-24 h-96 w-96 rounded-full bg-brand/20 blur-[110px]" />
        <div className="pointer-events-none absolute -right-24 bottom-10 h-96 w-96 rounded-full bg-purple-600/20 blur-[110px]" />

        {/* LOGO */}
        <Link
          to="/signin"
          className="relative z-10 flex w-fit items-center gap-3"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand shadow-lg shadow-brand/20">
            <FaHeart className="text-2xl text-white" />
          </div>

          <span className="font-heading text-3xl font-extrabold tracking-tight">
          <img src={Logo} className="w-56"/>
          </span>
        </Link>

        {/* BRAND CONTENT */}
        <div className="relative z-10 max-w-xl py-12">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/10 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-brand-light">
            <FaHeart />
            Meaningful Connections
          </div>

          <h1 className="font-heading text-5xl font-extrabold leading-[1.15] xl:text-6xl">
            Find someone
            <span className="block text-brand">
              worth meeting.
            </span>
          </h1>

          <p className="mt-7 max-w-lg text-base leading-8 text-gray-400">
            LastLink brings people together through
            authentic profiles, shared interests,
            and meaningful conversations.
          </p>

          {/* FEATURE CARDS */}
          <div className="mt-10 grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
              <FaUserFriends className="mb-4 text-2xl text-brand" />

              <h3 className="font-heading text-sm font-bold">
                Meet New People
              </h3>

              <p className="mt-2 text-xs leading-6 text-gray-400">
                Discover connections that share
                your interests.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
              <FaShieldAlt className="mb-4 text-2xl text-brand" />

              <h3 className="font-heading text-sm font-bold">
                Privacy Controls
              </h3>

              <p className="mt-2 text-xs leading-6 text-gray-400">
                Manage your personal profile
                and account settings.
              </p>
            </div>
          </div>

          {/* EXTRA NOTE */}
          <div className="mt-8 flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4">
            <FaCheckCircle className="mt-1 shrink-0 text-emerald-400" />

            <p className="text-xs leading-6 text-gray-400">
              Create your free account and complete
              your dating profile to get started.
            </p>
          </div>
        </div>

        {/* LEFT FOOTER */}
        <div className="relative z-10 flex items-center justify-between gap-4 text-xs text-gray-500">
          <p>
            © {new Date().getFullYear()} LastLink
          </p>

          <span className="flex items-center gap-2">
            <FaLock />
            Members 30+
          </span>
        </div>
      </aside>

      {/* RIGHT AUTHENTICATION CONTENT */}
      <main className="relative flex min-h-screen flex-col overflow-hidden bg-dark px-5 py-7 sm:px-10 lg:px-12 xl:px-16">

        <div className="pointer-events-none absolute right-0 top-0 h-72 w-72 rounded-full bg-brand/[0.055] blur-[100px]" />

        {/* MOBILE HEADER */}
        <div className="relative z-10 mb-10 flex items-center justify-between">
          <Link
            to="/signin"
            className="flex items-center gap-2 font-heading text-2xl font-extrabold lg:hidden"
          >
            <FaHeart className="text-brand" />
            Last<span className="-ml-2 text-brand">Link</span>
          </Link>

          <div className="ml-auto flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.035] px-4 py-2 text-xs text-gray-400">
            <FaShieldAlt className="text-brand-light" />
            30+ Members Only
          </div>
        </div>

        {/* SIGNUP / SIGNIN PAGE */}
        <div className="relative z-10 mx-auto flex w-full max-w-[470px] flex-1 flex-col justify-center py-6">
          <Outlet />
        </div>

        {/* RIGHT FOOTER */}
        <footer className="relative z-10 mt-10 border-t border-white/10 pt-6 text-center text-xs text-gray-600">
          LastLink — Meaningful Connections
        </footer>
      </main>
    </div>
  );
}
