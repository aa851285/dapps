
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    FaHeart,
    FaCompass,
    FaComments,
    FaUserCircle,
    FaCrown,
    FaArrowRight,
    FaRegHeart,
    FaShieldAlt,
    FaStar,
    FaCamera,
    FaCheckCircle,
    FaExclamationTriangle,
    FaRedoAlt,
    FaMapMarkerAlt,
    FaBriefcase,
} from "react-icons/fa";

import { useAuth } from "../../context/AuthContext";
import { profileAPI } from "../../api/axios";



const features = [
    {
        icon: FaCompass,
        title: "Discover People",
        description: "Explore profiles and discover potential connections.",
        path: "/discover",
    },
    {
        icon: FaRegHeart,
        title: "Your Matches",
        description: "Connect with members who share mutual interest.",
        path: "/matches",
    },
    {
        icon: FaComments,
        title: "Private Messages",
        description: "Enjoy conversations with your future matches.",
        path: "/messages",
    },
];

export default function Dashboard() {
    const { user } = useAuth();

    const [profile, setProfile] = useState(null);
    const [loadingProfile, setLoadingProfile] = useState(true);
    const [profileError, setProfileError] = useState("");

    async function loadProfile() {
        setLoadingProfile(true);
        setProfileError("");

        try {
            const { data } = await profileAPI.getMe();
            setProfile(data.profile);
        } catch (error) {
            setProfileError(
                error.response?.data?.message ||
                "Could not load your profile."
            );
        } finally {
            setLoadingProfile(false);
        }
    }

    useEffect(() => {
        let active = true;

        profileAPI
            .getMe()
            .then(({ data }) => {
                if (active) setProfile(data.profile);
            })
            .catch((error) => {
                if (active) {
                    setProfileError(
                        error.response?.data?.message ||
                        "Could not load your profile."
                    );
                }
            })
            .finally(() => {
                if (active) setLoadingProfile(false);
            });

        return () => {
            active = false;
        };
    }, []);


    const name =
        profile?.displayName ||
        user?.name ||
        "LastLink Member";

    const firstName = name.trim().split(/\s+/)[0];

    const photos = profile?.photos || [];

    const mainPhoto =
        photos.find((photo) => photo.isPrimary) ||
        photos[0];

    const completion = Math.min(
        100,
        Math.max(
            0,
            Number(profile?.completionPercentage || 0)
        )
    );

    const membership = user?.membership?.plan || "free";

    const location = [
        profile?.location?.city,
        profile?.location?.country,
    ].filter(Boolean).join(", ");

    return (
        <div className="min-h-screen bg-dark text-white">

            <div>
                <main className="mx-auto max-w-[1400px] space-y-8 px-5 py-8 sm:px-8 xl:px-12">


                    {profileError && (
                        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-yellow-500/20 bg-yellow-500/10 p-4 text-sm text-yellow-100">
                            <span>{profileError}</span>
                            <button
                                type="button"
                                onClick={loadProfile}
                                className="inline-flex items-center gap-2 font-semibold"
                            >
                                <FaRedoAlt />
                                Retry
                            </button>
                        </div>
                    )}

                    {/* HERO */}
                    <section className="relative overflow-hidden rounded-3xl border border-brand/20 bg-gradient-to-br from-[#512037] via-[#2a1b35] to-[#17152a] p-7 sm:p-10">
                        <div className="pointer-events-none absolute -right-12 -top-20 h-80 w-80 rounded-full bg-brand/20 blur-[90px]" />

                        <div className="relative z-10 max-w-2xl">
                            <span className="inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/15 px-4 py-2 text-xs font-semibold text-brand-light">
                                <FaHeart />
                                Welcome to LastLink
                            </span>

                            <h1 className="mt-6 font-heading text-3xl font-extrabold leading-tight sm:text-4xl xl:text-5xl">
                                Welcome back,
                                <span className="block text-brand-light">
                                    {firstName}!
                                </span>
                            </h1>

                            <p className="mt-5 max-w-lg text-sm leading-7 text-gray-300">
                                Your space for meaningful connections.
                                Discover new people, build connections and manage your dating profile in one place.
                            </p>


                            <Link
                                to="/discover"
                                className="mt-7 inline-flex items-center gap-3 rounded-xl bg-brand px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-brand-dark"
                            >
                                <FaCompass />
                                Start discovering
                                <FaArrowRight size={12} />
                            </Link>

                        </div>
                    </section>

                    {/* OVERVIEW CARDS */}
                    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <div className="rounded-2xl border border-dark-border bg-dark-card p-6">
                            <FaUserCircle className="mb-5 text-2xl text-brand" />
                            <p className="text-sm text-gray-400">Your Profile</p>
                            <h3 className="mt-2 font-heading text-2xl font-bold">
                                {loadingProfile ? "..." : `${completion}%`}
                            </h3>
                            <p className="mt-2 text-xs text-gray-500">
                                Profile completion
                            </p>
                        </div>

                        <div className="rounded-2xl border border-dark-border bg-dark-card p-6">
                            <FaCamera className="mb-5 text-2xl text-brand" />
                            <p className="text-sm text-gray-400">Photos</p>
                            <h3 className="mt-2 font-heading text-2xl font-bold">
                                {loadingProfile ? "..." : photos.length}
                                <span className="text-sm font-normal text-gray-500"> / 6</span>
                            </h3>
                            <p className="mt-2 text-xs text-gray-500">
                                Uploaded profile photos
                            </p>
                        </div>

                        <div className="rounded-2xl border border-dark-border bg-dark-card p-6">
                            <FaCrown className="mb-5 text-2xl text-yellow-400" />
                            <p className="text-sm text-gray-400">Membership</p>
                            <h3 className="mt-2 font-heading text-2xl font-bold capitalize">
                                {membership}
                            </h3>
                            <p className="mt-2 text-xs text-gray-500">
                                Current account plan
                            </p>
                        </div>

                        <div className="rounded-2xl border border-dark-border bg-dark-card p-6">
                            <FaShieldAlt className="mb-5 text-2xl text-emerald-400" />
                            <p className="text-sm text-gray-400">Profile Review</p>
                            <h3 className="mt-2 font-heading text-lg font-bold capitalize">
                                {loadingProfile
                                    ? "Checking..."
                                    : profile?.moderationStatus || "Pending"}
                            </h3>
                            <p className="mt-2 text-xs text-gray-500">
                                Moderation status
                            </p>
                        </div>
                    </section>

                    {/* PROFILE AND COMPLETION */}
                    <section className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
                        <div className="rounded-2xl border border-dark-border bg-dark-card p-6 sm:p-8">
                            <div className="mb-7 flex items-center justify-between">
                                <h2 className="font-heading text-xl font-bold">
                                    Your Profile
                                </h2>
                                <FaUserCircle className="text-2xl text-brand" />
                            </div>

                            <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
                                <div className="flex h-30 w-30 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-brand/20 bg-brand/10">
                                    {mainPhoto ? (
                                        <img
                                            src={mainPhoto.url}
                                            alt="Main profile picture"
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <FaUserCircle className="text-6xl text-brand/50" />
                                    )}
                                </div>

                                <div className="min-w-0 flex-1 space-y-3">
                                    <h3 className="font-heading text-2xl font-bold">
                                        {name}
                                    </h3>

                                    {location && (
                                        <p className="flex items-center gap-2 text-sm text-gray-400">
                                            <FaMapMarkerAlt className="text-brand" />
                                            {location}
                                        </p>
                                    )}

                                    {profile?.occupation && (
                                        <p className="flex items-center gap-2 text-sm text-gray-400">
                                            <FaBriefcase className="text-brand" />
                                            {profile.occupation}
                                        </p>
                                    )}

                                    <p className="text-sm leading-7 text-gray-400">
                                        {profile?.bio ||
                                            "Your biography will appear here once you complete your profile."}
                                    </p>
                                </div>
                            </div>

                            {profile?.interests?.length > 0 && (
                                <div className="mt-7 flex flex-wrap gap-2">
                                    {profile.interests.map((interest) => (
                                        <span
                                            key={interest}
                                            className="rounded-full border border-brand/20 bg-brand/10 px-3 py-1.5 text-xs text-brand-light"
                                        >
                                            {interest}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="rounded-2xl border border-dark-border bg-dark-card p-6 sm:p-8">
                            <div className="mb-6 flex items-center gap-3">
                                <FaStar className="text-brand" />
                                <h2 className="font-heading text-xl font-bold">
                                    Profile Progress
                                </h2>
                            </div>

                            <div className="mb-3 flex items-center justify-between">
                                <span className="text-sm text-gray-400">
                                    Completion
                                </span>
                                <span className="font-heading text-2xl font-bold text-brand-light">
                                    {completion}%
                                </span>
                            </div>

                            <div className="h-3 overflow-hidden rounded-full bg-white/10">
                                <div
                                    className="h-full rounded-full bg-gradient-to-r from-brand to-brand-light transition-all duration-500"
                                    style={{ width: `${completion}%` }}
                                />
                            </div>

                            <div className="mt-6 flex items-start gap-3 rounded-xl bg-white/[0.035] p-4">
                                {profile?.onboarding?.completed ? (
                                    <FaCheckCircle className="mt-1 shrink-0 text-emerald-400" />
                                ) : (
                                    <FaExclamationTriangle className="mt-1 shrink-0 text-yellow-400" />
                                )}

                                <p className="text-xs leading-6 text-gray-400">
                                    {profile?.onboarding?.completed
                                        ? "Your onboarding is complete. Profile visibility remains subject to moderation."
                                        : "Finish the onboarding steps to complete your dating profile."}
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* UPCOMING MEMBER FEATURES */}
                    <section>
                        <div className="mb-6">
                            <h2 className="font-heading text-2xl font-bold">
                                Your Dating Experience
                            </h2>
                            <p className="mt-2 text-sm text-gray-400">
                                Explore your connections and start conversations. Membership and verification rules still apply.
                            </p>
                        </div>

                        <div className="grid gap-5 md:grid-cols-3">
                            {features.map((feature) => {
                                const Icon = feature.icon;

                                return (
                                    <div
                                        key={feature.title}
                                        className="rounded-2xl border border-dark-border bg-dark-card p-6"
                                    >
                                        <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                                            <Icon size={23} />
                                        </div>

                                        <h3 className="font-heading text-lg font-bold">
                                            {feature.title}
                                        </h3>

                                        <p className="mt-3 min-h-14 text-sm leading-7 text-gray-400">
                                            {feature.description}
                                        </p>

                                        <Link to={feature.path} className="mt-5 flex items-center gap-2 border-t border-white/10 pt-4 text-sm font-semibold text-brand-light">Open {feature.title}<FaArrowRight /></Link>
                                    </div>
                                );
                            })}
                        </div>
                    </section>

                    {/* PREMIUM */}
                    <section className="rounded-3xl border border-yellow-500/20 bg-gradient-to-r from-[#39231d] to-[#25182e] p-7 sm:p-9">
                        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                            <div>
                                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-yellow-400">
                                    <FaCrown />
                                    LastLink Premium
                                </span>

                                <h2 className="mt-4 font-heading text-2xl font-bold">
                                    Unlock More Connections
                                </h2>

                                <p className="mt-3 max-w-xl text-sm leading-7 text-gray-400">
                                    Unlimited likes, advanced filters,
                                    enhanced messaging and premium profile
                                    features are available on eligible plans.
                                </p>
                            </div>

                            <Link to="/premium" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3.5 text-sm font-semibold text-white"><FaCrown/> View memberships</Link>
                        </div>
                    </section>

                    <footer className="border-t border-dark-border py-7 text-center text-xs text-gray-500">
                        © {new Date().getFullYear()} LastLink.
                        All rights reserved.
                    </footer>
                </main>
            </div>
        </div>
    );
}
