import MatchCelebration from "./MatchCelebration";
import MemberProfileDialog from "../../components/common/MemberProfileDialog";
import DiscoveryPhoto from "./DiscoveryPhoto";
import ReportMemberButton from "../../components/common/ReportMemberButton";
import BlockMemberButton from "../../components/common/BlockMemberButton";

import { useCallback, useEffect, useRef, useState } from "react";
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
  const [profileId,setProfileId]=useState(null);
  const selectedProfile=members.find(member=>member.userId===profileId);
  const [view,setView]=useState("focus");
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState(null);
  const actionLock=useRef(false);
  const [actionError,setActionError]=useState("");
  const [error, setError] = useState("");
  const [notification, setNotification] = useState("");
  const [newMatch, setNewMatch] = useState(null);


  const [likeQuota, setLikeQuota] = useState(null);
  const [premiumQuota,setPremiumQuota]=useState(null);
  const [boostBusy,setBoostBusy]=useState(false);
  const [boostError,setBoostError]=useState("");
  const [now,setNow]=useState(Date.now());
  const loadPremiumQuota=useCallback(async()=>{try{const {data}=await api.get("/discover/premium-quota");setPremiumQuota(data.quota);}catch{setPremiumQuota(null);}},[]);
  useEffect(()=>{loadPremiumQuota();const timer=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(timer);},[loadPremiumQuota]);
  const boostSeconds=Math.max(0,Math.ceil((new Date(premiumQuota?.boosts?.activeUntil||0).getTime()-now)/1000));
  const startBoost=async()=>{if(boostBusy||boostSeconds||!premiumQuota?.boosts?.remaining)return;setBoostBusy(true);setBoostError("");try{const {data}=await api.post("/discover/boost");setPremiumQuota(data.quota);setNow(Date.now());}catch(e){if(e.response?.data?.quota)setPremiumQuota(e.response.data.quota);setBoostError(e.response?.data?.message||"Unable to activate boost.");}finally{setBoostBusy(false);}};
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
  if (actionLock.current) return false;
  actionLock.current=true;
  setActionError("");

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

    if (action === "like" || action === "super-like") {
      if(action==="super-like")await loadPremiumQuota();
      // Allow the confirmed Like animation to finish before advancing.
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) await new Promise(resolve => window.setTimeout(resolve, 300));
      {
        setMembers((previous) =>
          previous.filter(
            (item) => item.userId !== member.userId
          )
        );

        if (data.matched) {
          setNewMatch({member:data.member,matchId:data.matchId});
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

    if(response?.code==="SUPER_LIKE_LIMIT_REACHED"){setActionError(response.message);if(response.premiumQuota)setPremiumQuota(response.premiumQuota);}
    else if (response?.code === "LIKE_LIMIT_REACHED") {
      setPremiumNotice(
        response.message ||
          "You've reached your daily Like limit."
      );

      if (response.quota) {
        setLikeQuota(response.quota);
      }
    } else {
      setActionError(response?.message || "Unable to save your decision.");
    }

    if(action==="like") throw err;
    return false;
  } finally {
    actionLock.current=false;
    setActingId(null);
  }
};



  return (
    <div className="min-h-screen bg-dark text-white">



      <main className="ll-discovery mx-auto max-w-7xl px-4 py-6 sm:px-7">

        {/* INTRO */}
        <section className="ll-hero relative mb-5 overflow-hidden rounded-3xl p-5 sm:p-7">
          <div className="pointer-events-none absolute -right-20 top-0 h-72 w-72 rounded-full bg-brand/20 blur-[85px]" />

          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand/15 px-4 py-2 text-xs font-semibold text-brand-light">
              <FaRegHeart />
              LastLink Discovery
            </span>

            <h2 className="mt-3 font-heading text-2xl font-bold sm:text-3xl">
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



        <section className="mb-5 grid gap-3 sm:grid-cols-2">
        <div className="ll-surface rounded-2xl p-5"><p className="text-xs font-semibold uppercase tracking-widest text-brand-light">★ Super Likes</p><h3 className="mt-2 font-heading text-xl font-bold">{premiumQuota?premiumQuota.superLikes.remaining+" / "+premiumQuota.superLikes.limit:"Unavailable"}</h3><p className="mt-2 text-xs text-gray-400">Show special interest. Resets daily at 00:00 UTC.</p>{premiumQuota?.superLikes.limit===0&&<Link to="/premium" className="mt-3 block text-sm text-brand-light">Explore Plus and VIP</Link>}</div>
        <div className="ll-surface rounded-2xl p-5"><p className="text-xs font-semibold uppercase tracking-widest text-brand-light">Profile boost</p><h3 className="mt-2 font-heading text-xl font-bold">{boostSeconds>0?"Active · "+Math.floor(boostSeconds/60)+":"+String(boostSeconds%60).padStart(2,"0"):premiumQuota?premiumQuota.boosts.remaining+" / "+premiumQuota.boosts.limit:"Unavailable"}</h3><p className="mt-2 text-xs text-gray-400">30-minute priority in eligible discovery. Resets monthly (UTC).</p>{boostError&&<p role="alert" className="mt-2 text-xs text-red-300">{boostError}</p>}{premiumQuota?.boosts.limit===0?<Link to="/premium" className="mt-3 block text-sm text-brand-light">Unlock boosts</Link>:<button type="button" disabled={boostBusy||boostSeconds>0||!premiumQuota?.boosts.remaining} onClick={startBoost} className="ll-primary mt-3 rounded-xl px-4 py-2 text-sm font-semibold disabled:opacity-40">{boostBusy?"Activating…":boostSeconds>0?"Boost active":"Activate boost"}</button>}</div>
        </section>
        {/* DAILY LIKE ALLOWANCE */}
        <section className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-dark-card p-4">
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
        {actionError&&<p role="alert" className="mb-4 rounded-xl border border-red-400/20 bg-red-500/10 p-3 text-sm text-red-300">{actionError}</p>}
        {!loading&&!error&&view==="focus"&&members.length>0&&<p className="mb-3 text-center text-xs text-gray-400">Swipe photo left to pass or right to like · or use the buttons below</p>}
        {/* MEMBER CARDS */}
        {!loading && !error && (
          <div className={view==="focus"?"mx-auto grid max-w-lg gap-5":"grid gap-5 md:grid-cols-2 2xl:grid-cols-3"}>
            {(view==="focus"?members.slice(0,1):members).map(member => (
              <article
                key={member.userId}
                className="ll-surface ll-profile-card overflow-hidden rounded-3xl"
              >
                <DiscoveryPhoto member={member} focus={view==="focus"} disabled={Boolean(actingId)} onDecision={action=>handleAction(member,action).catch(()=>{})}/>
                {/* DETAILS */}
                <button type="button" disabled={Boolean(actingId)} onClick={()=>{setActionError("");setPremiumNotice("");setProfileId(member.userId);}} className="mx-5 mt-4 rounded-xl border border-brand/30 px-4 py-3 text-sm font-semibold text-brand-light hover:bg-brand/10">View full profile</button>
                <div className="space-y-4 p-5">
                  <details className="rounded-xl border border-white/10 px-3 py-2"><summary className="cursor-pointer text-xs text-gray-400">Safety options</summary><div className="mt-3 flex flex-wrap gap-2">
                  <BlockMemberButton userId={member.userId} name={member.displayName} onBlocked={id=>{setMembers(items=>items.filter(item=>item.userId!==id));setNotification("Member blocked.");}}/>
                  <ReportMemberButton userId={member.userId}/></div></details>
{member.compatibility&&(member.compatibility.sharedInterests?.length>0||member.compatibility.sameGoal)&&<section className="rounded-xl border border-brand/25 bg-brand/10 p-4"><h3 className="font-semibold text-brand-light">Things in common</h3>{member.compatibility.sameGoal&&<p className="mt-2 text-xs text-gray-300">Matching relationship goals</p>}{member.compatibility.sharedInterests?.length>0&&<p className="mt-2 text-xs text-gray-300">Shared interests: {member.compatibility.sharedInterests.join(", ")}</p>}</section>}
                  {member.occupation && (
                    <p className="flex items-center gap-2 text-xs text-gray-400">
                      <FaBriefcase className="text-brand-light" />
                      {member.occupation}
                    </p>
                  )}

                  <p className="text-sm leading-6 text-gray-300">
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

                  <button type="button" disabled={Boolean(actingId)||!premiumQuota?.superLikes.remaining} onClick={()=>handleAction(member,"super-like").catch(()=>{})} className="w-full rounded-xl border border-brand/40 bg-brand/10 p-3 text-sm font-semibold text-brand-light disabled:opacity-40">★ Super Like</button>
                  {/* ACTIONS */}
                  <div className="grid grid-cols-2 gap-3 border-t border-white/10 pt-5">
                    <button
                      type="button"
                      disabled={Boolean(actingId)}
                      onClick={() =>
                        handleAction(member, "pass")
                      }
                      className="ll-pass-button flex items-center justify-center gap-2 rounded-full border border-white/15 px-4 py-3.5 text-sm font-semibold text-gray-300 disabled:opacity-40"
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

      {selectedProfile&&!newMatch&&<MemberProfileDialog key={selectedProfile.userId} member={selectedProfile} busy={Boolean(actingId)} error={actionError||premiumNotice} onClose={()=>setProfileId(null)} onDecision={async action=>{try{if(await handleAction(selectedProfile,action))setProfileId(null);}catch{}}} onBlocked={id=>{setMembers(items=>items.filter(item=>item.userId!==id));setProfileId(null);setNotification("Member blocked.");}}/>}
      {newMatch&&<MatchCelebration match={newMatch} onClose={()=>setNewMatch(null)}/>}

      <footer className="py-8 text-center text-xs text-gray-600">
        © {new Date().getFullYear()} LastLink
      </footer>
    </div>
  );
}
