
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    FaHeart,
    FaArrowLeft,
    FaCompass,
    FaSpinner,
    FaRedoAlt,
    FaMapMarkerAlt,
    FaComments,
    FaArrowRight,
    FaUserCircle,
} from "react-icons/fa";

import api from "../../api/axios";

export default function Matches() {
    const [matches, setMatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadMatches = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const { data } = await api.get(
                "/discover/matches"
            );

            setMatches(data.matches || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load matches."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadMatches();
    }, [loadMatches]);

    return (
        <div className="min-h-screen bg-dark text-white">
            <header className="border-b border-white/10 bg-[#17111f]">
                <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
                    <div className="flex items-center gap-4">
                        <Link
                            to="/dashboard"
                            aria-label="Back to dashboard"
                            className="rounded-xl border border-white/10 p-3 text-gray-300"
                        >
                            <FaArrowLeft />
                        </Link>
                        <div>
                            <h1 className="font-heading text-2xl font-bold">
                                My Matches
                            </h1>
                            <p className="mt-1 text-xs text-gray-500">
                                People you mutually liked
                            </p>
                        </div>
                    </div>

                    <Link
                        to="/discover"
                        className="flex items-center gap-2 rounded-xl bg-brand px-4 py-3 text-xs font-semibold"
                    >
                        <FaCompass />
                        Discover
                    </Link>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-5 py-9 sm:px-8">
                <div className="mb-8 rounded-3xl border border-brand/20 bg-gradient-to-r from-[#48243c] to-[#20182e] p-8">
                    <div className="mb-4 flex items-center gap-3 text-brand-light">
                        <FaHeart size={25} />
                        <span className="text-sm font-semibold">
                            Your Connections
                        </span>
                    </div>
                    <h2 className="font-heading text-3xl font-bold">
                        Connections start here.
                    </h2>
                    <p className="mt-3 text-sm text-gray-300">
                        When you and another member like each other,
                        your match will appear here.
                    </p>
                </div>

                {error && (
                    <div role="alert" className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-red-300">
                        {error}
                    </div>
                )}

                <div className="mb-6 flex items-center justify-between">
                    <h3 className="font-heading text-xl font-bold">
                        Your Matches
                        {!loading && (
                            <span className="ml-3 text-brand-light">
                                ({matches.length})
                            </span>
                        )}
                    </h3>
                    <button
                        type="button"
                        onClick={loadMatches}
                        disabled={loading}
                        className="flex items-center gap-2 text-xs text-gray-400 hover:text-white disabled:opacity-50"
                    >
                        <FaRedoAlt />
                        Refresh
                    </button>
                </div>

                {loading && (
                    <div className="flex justify-center py-20">
                        <FaSpinner className="animate-spin text-3xl text-brand" />
                    </div>
                )}

                {!loading && !error && matches.length === 0 && (
                    <div className="rounded-3xl border border-white/10 bg-dark-card px-6 py-16 text-center">
                        <FaHeart className="mx-auto text-5xl text-brand/40" />
                        <h3 className="mt-6 font-heading text-2xl font-bold">
                            No matches yet
                        </h3>
                        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-gray-400">
                            Explore compatible members and send likes.
                            Your mutual connections will appear here.
                        </p>
                        <Link
                            to="/discover"
                            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-brand px-6 py-3 font-semibold"
                        >
                            <FaCompass />
                            Find Members
                        </Link>
                    </div>
                )}

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {matches.map(({ matchId, member, matchedAt }) => (
                        <article
                            key={matchId}
                            className="overflow-hidden rounded-2xl border border-white/10 bg-dark-card"
                        >
                            <div className="relative aspect-[5/4] bg-[#35263e]">
                                {member.primaryPhoto ? (
                                    <img
                                        src={member.primaryPhoto}
                                        alt={member.displayName}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <div className="flex h-full items-center justify-center">
                                        <FaUserCircle className="text-6xl text-gray-500" />
                                    </div>
                                )}
                                <span className="absolute right-3 top-3 flex items-center gap-2 rounded-full bg-brand px-3 py-2 text-[11px] font-bold">
                                    <FaHeart />
                                    Matched
                                </span>
                            </div>

                            <div className="p-6">
                                <h3 className="font-heading text-xl font-bold">
                                    {member.displayName}
                                    {member.age !== null && `, ${member.age}`}
                                </h3>

                                {member.city && (
                                    <p className="mt-3 flex items-center gap-2 text-xs text-gray-400">
                                        <FaMapMarkerAlt className="text-brand" />
                                        {member.city}
                                    </p>
                                )}

                                <p className="mt-4 line-clamp-2 text-sm leading-6 text-gray-400">
                                    {member.bio}
                                </p>

                                <p className="mt-5 border-t border-white/10 pt-4 text-xs text-gray-500">
                                    Matched on{" "}
                                    {new Date(matchedAt).toLocaleDateString()}
                                </p>


                                <Link
                                    to={`/messages?match=${matchId}`}
                                    className="mt-4 flex items-center justify-center gap-3 rounded-xl bg-brand px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-brand-dark"
                                >
                                    <FaComments />
                                    Send Message
                                    <FaArrowRight />
                                </Link>

                            </div>
                        </article>
                    ))}
                </div>
            </main>
        </div>
    );
}
