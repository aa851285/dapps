import ReportMemberButton from "../../components/common/ReportMemberButton";
import BlockMemberButton from "../../components/common/BlockMemberButton";

import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  FaHeart,
  FaTimes,
  FaMapMarkerAlt,
  FaBriefcase,
  FaArrowLeft,
  FaRedoAlt,
  FaSpinner,
  FaCrown,
  FaCheckCircle,
  FaUserCircle,
  FaRegHeart,
  FaLock,
  FaInfinity,
} from "react-icons/fa";

import api, { subscriptionAPI } from "../../api/axios";
import HeartBurstLike from "./HeartBurstLike";




const goalLabels = {
  long_term: "Long-term relationship",
  short_term: "Short-term dating",
  marriage: "Marriage",
  friendship: "Friendship",
  figuring_out: "Figuring things out",
};

export default function Discover() {
  const [members, setMembers] = useState([]);
  const [view,setView]=useState("focus");
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState(null);
  const [error, setError] = useState("");
  const [notification, setNotification] = useState("");
  const [newMatch, setNewMatch] = useState(null);


  const [likeQuota, setLikeQuota] = useState(null);
  const [premiumNotice, setPremiumNotice] = useState("");


  const [filterOpen, setFilterOpen] = useState(false);

  const [membership, setMembership] = useState(null);

  const [filters, setFilters] = useState({
    goal: "",
    interest: "",
    occupation: "",
  });

  const [appliedFilters, setAppliedFilters] = useState({});




  const loadLikeQuota = async () => {
    try {
      const { data } = await api.get(
        "/discover/like-quota"
      );

      setLikeQuota(data.quota);
    } catch (error) {
      console.error(
        "Unable to load Like quota:",
        error.response?.data?.message || error.message
      );
    }
  };


  useEffect(() => {
    loadLikeQuota();
  }, []);






  const loadMembers = useCallback(async (activeFilters = {}) => {
    setLoading(true);
    setError("");

    try {
      const { data } = await api.get("/discover", {
        params: activeFilters,
      });

      setMembers(data.members || []);
      setAppliedFilters(activeFilters);

      if (data.membership) {
        setMembership((previous) => ({
          ...previous,
          plan: data.membership.plan,
          features: {
            ...(previous?.features || {}),
            advancedFilters:
              data.membership.advancedFilters,
          },
        }));
      }
    } catch (err) {
      setMembers([]);
      console.error("Discover API error:", {
        status: err.response?.status,
        response: err.response?.data,
        message: err.message,
      });

      if (
        err.response?.data?.code === "PREMIUM_REQUIRED"
      ) {
        setError(
          "Advanced filters require LastLink Plus or VIP."
        );
      } else if (err.response?.status === 401) {
        setError(
          "Your session has expired. Please sign in again."
        );
      } else if (err.response?.status === 403) {
        setError(
          err.response?.data?.message ||
          "Your profile must be approved before using Discover."
        );
      } else {
        setError(
          err.response?.data?.message ||
          `Unable to load discovery profiles. ${err.message || "Unknown error"
          }`
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);



  const canUseAdvancedFilters = membership?.features?.advancedFilters === true;
  const applyAdvancedFilters = async (event) => {
    event.preventDefault();
    if (!canUseAdvancedFilters || loading || actingId) return;
    const cleaned = Object.fromEntries(Object.entries(filters).map(([key,value]) => [key,value.trim()]).filter(([,value]) => value));
    setFilterOpen(false);
    await loadMembers(cleaned);
  };
  const clearAdvancedFilters = async () => {
    setFilters({goal:"",interest:"",occupation:""});
    setFilterOpen(false);
    await loadMembers({});
  };
  useEffect(() => { loadMembers(); }, [loadMembers]);



  useEffect(() => {
    let active = true;

    subscriptionAPI.getMe()
      .then(({ data }) => {
        if (active) {
          setMembership(data.membership);
        }
      })
      .catch((err) => {
        console.error(
          "Membership check failed:",
          err.response?.data?.message || err.message
        );
      });

    return () => {
      active = false;
    };
  }, []);


 
const handleAction = async (member, action) => {
  if (actingId) return false;

  setActingId(member.userId);
  setError("");
  setNotification("");
  setPremiumNotice("");

  try {
    const { data } = await api.post(
      `/discover/${member.userId}/${action}`
    );

    if (action === "like" && data.quota) {
      setLikeQuota(data.quota);
    }

    if (action === "like") {
      // Wait until the heart explosion finishes.
      await new Promise(resolve => window.setTimeout(resolve, 1050));
      {
        setMembers((previous) =>
          previous.filter(
            (item) => item.userId !== member.userId
          )
        );

        if (data.matched) {
          setNewMatch(data.member);
        } else {
          setNotification(
            `You liked ${member.displayName}.`
          );
        }
      }
    } else {
      setMembers((previous) =>
        previous.filter(
          (item) => item.userId !== member.userId
        )
      );

      setNotification("Profile skipped.");
    }

    return true;
  } catch (err) {
    const response = err.response?.data;

    if (response?.code === "LIKE_LIMIT_REACHED") {
      setPremiumNotice(
        response.message ||
          "You've reached your daily Like limit."
      );

      if (response.quota) {
        setLikeQuota(response.quota);
      }
    } else {
      setError(
        response?.message ||
          "Unable to save your decision."
      );
    }

    if(action==="like") throw err;
    return false;
  } finally {
    setActingId(null);
  }
};



  return (
    <div className="min-h-screen bg-dark text-white">



      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-7">

        {/* INTRO */}
        <section className="ll-hero relative mb-8 overflow-hidden rounded-3xl p-7 sm:p-10">
          <div className="pointer-events-none absolute -right-20 top-0 h-72 w-72 rounded-full bg-brand/20 blur-[85px]" />

          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/15 px-4 py-2 text-xs font-semibold text-brand-light">
              <FaRegHeart />
              LastLink Discovery
            </span>

            <h2 className="mt-5 font-heading text-3xl font-bold sm:text-4xl">
              Find someone worth meeting.
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-gray-300">
              Explore real member profiles based on
              compatible age and dating preferences.
              Send a like when someone catches your eye.
            </p>
          </div>
        </section>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-300"
          >
            {error}
          </div>
        )}

        {notification && (
          <div
            role="status"
            className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-5 py-4 text-sm text-emerald-300"
          >
            <FaCheckCircle />
            {notification}
          </div>
        )}

        {/* RESULTS TOOLBAR */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-heading text-2xl font-bold">
              Member Discovery
            </h3>

            <p className="mt-2 text-xs text-gray-500">
              {loading
                ? "Finding compatible profiles..."
                : `${members.length} profiles in this batch`}
            </p>
          </div>

          <button
            type="button"
            onClick={() => loadMembers(appliedFilters)}
            disabled={loading || Boolean(actingId)}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-xs font-semibold text-gray-300 hover:border-brand/40 disabled:opacity-50"
          >
            <FaRedoAlt />
            Refresh Members
          </button>
        </div>

        <div className="mb-5 flex flex-wrap items-center gap-3">
          <button type="button" onClick={()=>setFilterOpen(v=>!v)} aria-expanded={filterOpen} className="rounded-xl border border-brand/30 bg-brand/10 px-4 py-2.5 text-sm font-semibold text-brand-light">{filterOpen?"Hide filters":"Discovery filters"}{!canUseAdvancedFilters?" · Plus / VIP":""}</button>
          {Object.keys(appliedFilters).length > 0 && <button disabled={loading || Boolean(actingId)} type="button" onClick={clearAdvancedFilters} className="text-sm text-brand-light underline">Clear filters</button>}
          <Link to="/matches" className="ml-auto text-sm font-semibold text-brand-light">My matches</Link>
        </div>
        {filterOpen && <section className="mb-6 rounded-2xl border border-white/10 bg-dark-card p-5">
          {canUseAdvancedFilters ? <form onSubmit={applyAdvancedFilters} className="grid gap-4 md:grid-cols-3">
            <label className="text-sm text-gray-300">Relationship goal<select value={filters.goal} onChange={e=>setFilters(v=>({...v,goal:e.target.value}))} className="mt-2 w-full rounded-lg border border-white/15 bg-dark p-3"><option value="">Any goal</option>{Object.entries(goalLabels).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
            {["interest","occupation"].map(key=><label key={key} className="text-sm capitalize text-gray-300">{key}<input value={filters[key]} maxLength={80} onChange={e=>setFilters(v=>({...v,[key]:e.target.value}))} className="mt-2 w-full rounded-lg border border-white/15 bg-dark p-3" /></label>)}
            <button disabled={loading || Boolean(actingId)} type="submit" className="ll-primary rounded-xl p-3 text-sm font-semibold">Apply filters</button>
          </form> : <p className="text-sm text-gray-300">Advanced filters are included with Plus and VIP. <Link to="/premium" className="font-semibold text-brand-light underline">Explore plans</Link></p>}
        </section>}
        {/* LOADING */}
        {loading && (
          <div className="flex min-h-64 flex-col items-center justify-center gap-4">
            <FaSpinner className="animate-spin text-3xl text-brand" />
            <p className="text-sm text-gray-400">
              Finding people you might connect with…
            </p>
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && members.length === 0 && (
          <div className="rounded-3xl border border-white/10 bg-dark-card px-6 py-16 text-center">
            <FaUserCircle className="mx-auto text-5xl text-brand/50" />

            <h3 className="mt-6 font-heading text-2xl font-bold">
              No new profiles right now
            </h3>

            <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-gray-400">
              There aren't any new compatible, approved
              profiles in this batch. You may have already
              viewed the available members.
            </p>

            <button
              onClick={() => loadMembers(appliedFilters)}
              className="mt-6 ll-primary rounded-xl px-6 py-3 text-sm font-semibold hover:bg-brand-dark"
            >
              Try Again
            </button>
          </div>
        )}



        {/* DAILY LIKE ALLOWANCE */}
        <section className="mb-7 flex flex-col gap-5 rounded-2xl border border-white/10 bg-[#211a2c] p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2 text-brand-light">
              <FaHeart />
              <span className="text-xs font-bold uppercase tracking-widest">
                Your Daily Likes
              </span>
            </div>

            {likeQuota?.unlimited ? (
              <div className="flex items-center gap-3">
                <FaInfinity className="text-2xl text-brand" />
                <h3 className="font-heading text-2xl font-bold">
                  Unlimited Likes
                </h3>
              </div>
            ) : (
              <h3 className="font-heading text-3xl font-bold">
                {likeQuota
                  ? `${likeQuota.remaining} / ${likeQuota.limit}`
                  : "Loading..."}
              </h3>
            )}

            <p className="mt-2 text-xs leading-6 text-gray-400">
              {likeQuota?.unlimited
                ? "Your membership currently includes unlimited Likes."
                : "Your free Like allowance resets daily at 00:00 UTC."}
            </p>
          </div>

          {!likeQuota?.unlimited && (
            <Link
              to="/premium"
              className="inline-flex shrink-0 items-center justify-center gap-3 rounded-xl bg-brand px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-brand-dark"
            >
              <FaCrown />
              Unlock Unlimited Likes
            </Link>
          )}
        </section>

        {premiumNotice && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-brand/30 bg-brand/10 p-5"
          >
            <div className="flex items-start gap-3">
              <FaLock className="mt-1 text-brand-light" />

              <div>
                <h3 className="font-semibold">
                  Daily Like Limit Reached
                </h3>

                <p className="mt-2 text-sm text-gray-400">
                  {premiumNotice}
                </p>

                <Link
                  to="/premium"
                  className="mt-4 inline-flex text-sm font-semibold text-brand-light hover:underline"
                >
                  Explore Premium Memberships
                </Link>
              </div>
            </div>
          </div>
        )}


        {!loading && !error && members.length>0 && <div className="mb-5 flex items-center justify-between gap-3"><span className="text-sm text-gray-400">{view==="focus"?"One connection at a time":"Browse your suggestions"}</span><div role="group" aria-label="Discovery view" className="flex gap-1 rounded-xl border border-white/10 p-1">{[["focus","Focus"],["grid","Grid"]].map(([value,label])=><button key={value} type="button" disabled={Boolean(actingId)} aria-pressed={view===value} onClick={()=>setView(value)} className={view===value?"ll-primary rounded-lg px-3 py-2 text-xs":"rounded-lg px-3 py-2 text-xs text-gray-300"}>{label}</button>)}</div></div>}
        {/* MEMBER CARDS */}
        {!loading && !error && (
          <div className={view==="focus"?"mx-auto grid max-w-lg gap-5":"grid gap-5 md:grid-cols-2 2xl:grid-cols-3"}>
            {(view==="focus"?members.slice(0,1):members).map(member => (
              <article
                key={member.userId}
                className="ll-surface ll-lift group overflow-hidden rounded-3xl transition duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-2xl hover:shadow-brand/5"
              >
                {/* PROFILE PHOTO */}
                <div className="relative aspect-[4/4.5] overflow-hidden bg-[#382b43]">
                  {member.primaryPhoto ? (
                    <img
                      src={member.primaryPhoto}
                      alt={`${member.displayName}'s profile`}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <FaUserCircle className="text-7xl text-white/20" />
                    </div>
                  )}

                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#130d1d] via-[#130d1d]/40 to-transparent p-6 pt-20">
                    <h3 className="font-heading text-2xl font-bold">
                      {member.displayName}
                      {member.age !== null && (
                        <span className="font-normal text-white/80">
                          , {member.age}
                        </span>
                      )}
                    </h3>

                    {member.idVerified && (
                      <p className="mt-2 text-xs font-semibold text-green-400">
                        &#10003; ID verified
                      </p>
                    )}

                    {member.city && (
                      <p className="mt-2 flex items-center gap-2 text-xs text-gray-200">
                        <FaMapMarkerAlt className="text-brand-light" />
                        {member.city}
                        {member.country
                          ? `, ${member.country}`
                          : ""}
                      </p>
                    )}
                  </div>
                </div>

                {/* DETAILS */}
                <div className="space-y-4 p-5">
                  <BlockMemberButton userId={member.userId} name={member.displayName} onBlocked={id=>{setMembers(items=>items.filter(item=>item.userId!==id));setNotification("Member blocked.");}}/>
                  <ReportMemberButton userId={member.userId}/>
                  {member.occupation && (
                    <p className="flex items-center gap-2 text-xs text-gray-400">
                      <FaBriefcase className="text-brand-light" />
                      {member.occupation}
                    </p>
                  )}

                  <p className="line-clamp-3 min-h-16 text-sm leading-6 text-gray-300">
                    {member.bio ||
                      "Explore this member's interests and relationship goals."}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {(member.interests || [])
                      .slice(0, 4)
                      .map(interest => (
                        <span
                          key={interest}
                          className="rounded-full border border-brand/20 bg-brand/10 px-3 py-1.5 text-[11px] text-brand-light"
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

                  {/* ACTIONS */}
                  <div className="grid grid-cols-2 gap-3 border-t border-white/10 pt-5">
                    <button
                      type="button"
                      disabled={Boolean(actingId)}
                      onClick={() =>
                        handleAction(member, "pass")
                      }
                      className="flex items-center justify-center gap-2 rounded-xl border border-white/15 px-4 py-3.5 text-sm font-semibold text-gray-300 transition hover:border-red-400/40 hover:bg-red-500/10 hover:text-red-300 disabled:opacity-40"
                    >
                      <FaTimes />
                      Pass
                    </button>


                    <HeartBurstLike
                      disabled={Boolean(actingId)}
                      onLike={() => handleAction(member, "like")}
                    />

                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {/* MUTUAL MATCH MODAL */}
      {newMatch && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="New mutual match"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-5 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-3xl border border-brand/40 bg-[#211629] p-8 text-center shadow-2xl shadow-brand/10">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-brand/20">
              <FaHeart className="animate-pulse text-4xl text-brand" />
            </div>

            <h2 className="mt-6 font-heading text-4xl font-extrabold text-brand-light">
              It's a Match!
            </h2>

            <p className="mt-4 text-sm leading-7 text-gray-300">
              You and <strong>{newMatch.displayName}</strong>
              {" "}liked each other!
            </p>

            <div className="mx-auto mt-6 h-32 w-32 overflow-hidden rounded-full border-4 border-brand/40 bg-brand/10">
              {newMatch.primaryPhoto ? (
                <img
                  src={newMatch.primaryPhoto}
                  alt={newMatch.displayName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <FaUserCircle className="mx-auto mt-7 text-6xl text-brand-light" />
              )}
            </div>

            <Link
              to="/matches"
              className="mt-8 flex items-center justify-center gap-3 rounded-xl bg-brand px-6 py-4 text-sm font-bold hover:bg-brand-dark"
            >
              <FaHeart />
              View My Matches
            </Link>

            <button
              type="button"
              onClick={() => setNewMatch(null)}
              className="mt-4 text-sm text-gray-400 hover:text-white"
            >
              Keep Discovering
            </button>
          </div>
        </div>
      )}

      <footer className="py-8 text-center text-xs text-gray-600">
        © {new Date().getFullYear()} LastLink
      </footer>
    </div>
  );
}
