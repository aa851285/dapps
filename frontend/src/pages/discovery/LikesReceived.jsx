
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  FaHeart,
  FaArrowLeft,
  FaCrown,
  FaLock,
  FaUserCircle,
  FaMapMarkerAlt,
  FaRegHeart,
  FaSpinner,
  FaRedoAlt,
  FaCheckCircle,
  FaShieldAlt,
  FaArrowRight,
  FaEye,
} from "react-icons/fa";

import {
  discoverAPI,
} from "../../api/axios";

const goalLabels = {
  long_term: "Long-term relationship",
  short_term: "Short-term dating",
  marriage: "Marriage",
  friendship: "Friendship",
  figuring_out: "Still figuring it out",
};

function PremiumLockedCard({ count }) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-brand/30 bg-[#241a2e] p-8 sm:p-12">

      <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-brand/15 blur-[100px]" />

      <div className="relative z-10 mx-auto max-w-xl text-center">

        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-brand/30 bg-brand/15 text-brand-light">
          <FaLock size={30} />
        </div>

        <span className="mt-7 inline-flex items-center gap-2 rounded-full border border-yellow-500/20 bg-yellow-500/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-yellow-300">
          <FaCrown />
          VIP Exclusive Feature
        </span>

        <h2 className="mt-6 font-heading text-3xl font-extrabold sm:text-4xl">
          See Who's Interested
          <span className="block text-brand-light">
            In You.
          </span>
        </h2>


        <p className="mt-5 text-sm leading-8 text-gray-300">
          {count === 0
            ? "You don't have any incoming Likes yet."
            : `You have ${count} ${count === 1 ? "person" : "people"
            } interested in your profile.`}
        </p>

        <p className="mt-3 text-sm font-semibold text-brand-light">
          Upgrade to LAST LINK VIP for $49.99/month
          to see who liked your profile.
        </p>


        <div className="mt-8 grid grid-cols-3 gap-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              aria-hidden="true"
              className="relative flex aspect-[3/4] items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#493148] to-[#241b32]"
            >
              <FaUserCircle className="text-5xl text-white/15 sm:text-6xl" />

              <div className="absolute inset-0 bg-black/10 backdrop-blur-sm" />

              <FaLock className="absolute text-2xl text-white/60" />
            </div>
          ))}
        </div>

        <p className="mt-3 text-xs text-gray-500">
          Illustrative locked cards — not actual member photos.
        </p>

        <Link
          to="/premium"
          className="mt-8 inline-flex items-center justify-center gap-3 rounded-xl bg-brand px-8 py-4 text-sm font-bold text-white transition hover:bg-brand-dark"
        >
          <FaCrown />
          Explore Premium
          <FaArrowRight />
        </Link>

        <p className="mt-5 flex items-center justify-center gap-2 text-xs text-gray-500">
          <FaShieldAlt />
          Your Free membership remains available.
        </p>
      </div>
    </div>
  );
}

export default function LikesReceived() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadLikes = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const { data } =
        await discoverAPI.getLikesReceived();

      setResult(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load incoming Likes."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLikes();
  }, [loadLikes]);

  const locked = result?.locked === true;
  const members = result?.members || [];
  const count = result?.count || 0;

  return (
    <div className="min-h-screen bg-dark text-white">

      {/* HEADER */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#17111f]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <div className="flex items-center gap-4">
            <Link
              to="/dashboard"
              aria-label="Back to dashboard"
              className="rounded-xl border border-white/10 p-3 text-gray-300 hover:bg-white/5"
            >
              <FaArrowLeft />
            </Link>

            <div>
              <h1 className="font-heading text-xl font-bold sm:text-2xl">
                Who Liked Me
              </h1>

              <p className="mt-1 text-xs text-gray-500">
                Discover members interested in you
              </p>
            </div>
          </div>

          <Link
            to="/premium"
            className="flex items-center gap-2 rounded-xl border border-yellow-500/20 bg-yellow-500/10 px-4 py-3 text-xs font-semibold text-yellow-300"
          >
            <FaCrown />
            Premium
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-5 py-8 sm:px-8">

        {/* HERO */}
        <section className="relative overflow-hidden rounded-3xl border border-brand/20 bg-gradient-to-r from-[#4b243e] via-[#2c1d39] to-[#1a1729] p-7 sm:p-10">
          <div className="pointer-events-none absolute -right-20 top-0 h-80 w-80 rounded-full bg-brand/20 blur-[90px]" />

          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/15 px-4 py-2 text-xs font-bold text-brand-light">
              <FaHeart />
              Incoming Connections
            </span>

            <h2 className="mt-6 font-heading text-3xl font-extrabold sm:text-4xl">
              Someone noticed you.
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-gray-300">
              See the interest your dating profile is
              receiving and explore meaningful connections.
            </p>

            {!loading && !error && (
              <div className="mt-7 inline-flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 px-5 py-3">
                <FaRegHeart className="text-brand-light" />

                <span className="font-heading text-xl font-bold">
                  {count}
                </span>

                <span className="text-sm text-gray-300">
                  {count === 1 ? "Eligible Like" : "Eligible Likes"}
                </span>
              </div>
            )}
          </div>
        </section>

        {error && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-300"
          >
            {error}

            <button
              type="button"
              onClick={loadLikes}
              className="flex items-center gap-2 font-semibold"
            >
              <FaRedoAlt />
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-gray-400">
            <FaSpinner className="animate-spin text-2xl text-brand" />
            Checking incoming Likes...
          </div>
        ) : !error && locked ? (
          <PremiumLockedCard count={count} />
        ) : !error && members.length === 0 ? (
          <section className="rounded-3xl border border-white/10 bg-dark-card px-6 py-16 text-center">
            <FaRegHeart className="mx-auto text-5xl text-brand/40" />

            <h3 className="mt-6 font-heading text-2xl font-bold">
              No incoming Likes yet
            </h3>

            <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-gray-400">
              Keep your profile updated and continue
              discovering people to build connections.
            </p>

            <Link
              to="/discover"
              className="mt-7 inline-flex items-center gap-3 rounded-xl bg-brand px-6 py-3.5 text-sm font-semibold"
            >
              Explore Members
              <FaArrowRight />
            </Link>
          </section>
        ) : !error && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-heading text-2xl font-bold">
                  People Who Liked You
                </h3>

                <p className="mt-2 text-xs text-gray-500">
                  Showing {members.length} eligible members.
                </p>
              </div>

              <button
                type="button"
                onClick={loadLikes}
                className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-xs text-gray-300 hover:bg-white/5"
              >
                <FaRedoAlt />
                Refresh
              </button>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {members.map((member) => (
                <article
                  key={member.userId}
                  className="overflow-hidden rounded-3xl border border-white/10 bg-[#211a2c] transition hover:border-brand/30"
                >
                  <div className="relative aspect-[4/4.5] overflow-hidden bg-[#34263f]">
                    {member.primaryPhoto ? (
                      <img
                        src={member.primaryPhoto}
                        alt={`${member.displayName}'s profile`}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <FaUserCircle className="text-7xl text-gray-500" />
                      </div>
                    )}

                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-6 pt-16">
                      <h4 className="font-heading text-2xl font-bold">
                        {member.displayName}
                        {member.age != null && `, ${member.age}`}
                      </h4>

                      {member.city && (
                        <p className="mt-2 flex items-center gap-2 text-xs text-gray-200">
                          <FaMapMarkerAlt className="text-brand-light" />
                          {member.city}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-4 p-6">
                    <p className="line-clamp-3 min-h-16 text-sm leading-7 text-gray-300">
                      {member.bio || "No biography provided."}
                    </p>

                    <div className="flex flex-wrap gap-2">
                      {(member.interests || [])
                        .slice(0, 5)
                        .map((interest) => (
                          <span
                            key={interest}
                            className="rounded-full border border-brand/20 bg-brand/10 px-3 py-1.5 text-xs text-brand-light"
                          >
                            {interest}
                          </span>
                        ))}
                    </div>

                    <p className="text-xs text-gray-500">
                      Looking for:{" "}
                      <span className="text-gray-300">
                        {goalLabels[member.relationshipGoal] ||
                          "Not specified"}
                      </span>
                    </p>

                    <div className="flex items-center gap-2 border-t border-white/10 pt-4 text-xs text-emerald-300">
                      <FaCheckCircle />
                      Real incoming Like
                    </div>

                    <p className="text-xs text-gray-500">
                      View this member in Discover if
                      they remain eligible and have not
                      already been passed or liked.
                    </p>
                  </div>
                </article>
              ))}
            </div>

            {result?.hasMore && (
              <p className="text-center text-xs text-gray-500">
                Showing the first 50 Likes.
                Pagination will be added in a later step.
              </p>
            )}
          </>
        )}

        <footer className="border-t border-white/10 pt-7 text-center text-xs text-gray-600">
          © {new Date().getFullYear()} LastLink
        </footer>
      </main>
    </div>
  );
}
