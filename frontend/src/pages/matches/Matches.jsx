import MemberProfileDialog from "../../components/common/MemberProfileDialog";
import UnmatchButton from "../../components/common/UnmatchButton";
import ReportMemberButton from "../../components/common/ReportMemberButton";
import BlockMemberButton from "../../components/common/BlockMemberButton";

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
    const [profileMatchId,setProfileMatchId]=useState(null);
    const selectedMatch=matches.find(item=>item.matchId===profileMatchId);
    const [search, setSearch] = useState("");
    const visibleMatches = matches.filter(({member}) => (member?.displayName || "").toLowerCase().includes(search.trim().toLowerCase()));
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


            <main className="mx-auto max-w-6xl px-4 py-6 sm:px-7">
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
                            className="mt-7 inline-flex items-center gap-2 ll-primary rounded-xl px-6 py-3 font-semibold"
                        >
                            <FaCompass />
                            Find Members
                        </Link>
                    </div>
                )}

                {!loading && matches.length > 0 && <label className="mb-5 block text-sm text-gray-300">Search your matches<input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by name" className="mt-2 block w-full max-w-md rounded-xl border border-white/15 bg-dark-card p-3 text-white"/></label>}
                {!loading && matches.length > 0 && visibleMatches.length === 0 && <p className="py-8 text-center text-gray-400">No matches found for this search.</p>}
                <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
                    {!loading && !error && visibleMatches.map(({ matchId, member, matchedAt }) => (
                        <article
                            key={matchId}
                            className="overflow-hidden ll-surface ll-lift rounded-2xl"
                        >
                            <div className="relative aspect-[5/4] bg-[#35263e]">
                                {member.primaryPhoto ? (
                                    <img
                                        src={member.primaryPhoto}
                                        alt={member.displayName}
                                        loading="lazy"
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

                            <div className="space-y-3 p-6">
                                <BlockMemberButton userId={member.userId} name={member.displayName} onBlocked={id=>setMatches(items=>items.filter(item=>item.member.userId!==id))}/>
                  <ReportMemberButton userId={member.userId}/>
                  <UnmatchButton matchId={matchId} name={member.displayName} onUnmatched={id=>setMatches(items=>items.filter(item=>item.matchId!==id))}/>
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

                                <button type="button" onClick={()=>setProfileMatchId(matchId)} className="rounded-xl border border-brand/30 px-4 py-2.5 text-sm font-semibold text-brand-light">View full profile</button>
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
            {selectedMatch&&<MemberProfileDialog key={selectedMatch.matchId} member={selectedMatch.member} matchId={selectedMatch.matchId} onClose={()=>setProfileMatchId(null)} onBlocked={id=>{setMatches(items=>items.filter(item=>item.member.userId!==id));setProfileMatchId(null);}} onUnmatched={id=>{setMatches(items=>items.filter(item=>item.matchId!==id));setProfileMatchId(null);}}/>}
        </div>
    );
}
