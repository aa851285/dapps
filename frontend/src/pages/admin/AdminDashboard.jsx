
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  FaHeart,
  FaUsers,
  FaUserCheck,
  FaUserClock,
  FaCrown,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaCheck,
  FaBan,
  FaSearch,
  FaSpinner,
  FaSyncAlt,
  FaShieldAlt,
  FaHome,
  FaImages,
  FaEye,
  FaArrowLeft,
  FaComments,
  FaExclamationTriangle,
  FaCreditCard,
  FaClipboardList,
  FaChartLine,
} from "react-icons/fa";

import api from "../../api/axios";
import AdminReports from "./AdminReports";
import { useAuth } from "../../context/AuthContext";

const navigation = [
  { id: "overview", title: "Overview", icon: FaHome },
  { id: "pending", title: "Profile Reviews", icon: FaUserClock },
  { id: "members", title: "Members", icon: FaUsers },
  { id: "operations", title: "Subscriptions & identity", icon: FaCreditCard },
  { id: "audit", title: "Audit activity", icon: FaClipboardList },
  { id: "analytics", title: "Growth analytics", icon: FaChartLine },
  { id: "reports", title: "Member reports", icon: FaShieldAlt },
];

const cardStyle =
  "ll-surface rounded-2xl p-5 sm:p-6";

function Avatar({ member, size = "normal" }) {
  const image = member?.profile?.primaryPhoto;

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-brand/15 ${
        size === "large" ? "h-20 w-20" : "h-11 w-11"
      }`}
    >
      {image ? (
        <img
          src={image}
          alt={member?.name || "Member"}
          className="h-full w-full object-cover"
        />
      ) : (
        <FaUsers className="text-xl text-brand-light" />
      )}
    </div>
  );
}

function StatCard({ title, value, icon: Icon }) {
  return (
    <div className={cardStyle}>
      <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-brand/10 text-brand">
        <Icon size={21} />
      </div>

      <p className="text-sm text-gray-400">{title}</p>

      <h3 className="mt-2 font-heading text-3xl font-bold">
        {value ?? "—"}
      </h3>
    </div>
  );
}

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("overview");
  const [mobileMenu, setMobileMenu] = useState(false);

  const [stats, setStats] = useState(null);
  const [operations,setOperations]=useState(null);
  const [opsLoading,setOpsLoading]=useState(false);
  const [opsError,setOpsError]=useState("");
  const [memberPlan,setMemberPlan]=useState("all");
  const [memberTotal,setMemberTotal]=useState(0);
  const [identity,setIdentity]=useState("all");
  const [memberSort,setMemberSort]=useState("newest");
  const [analyticsDays,setAnalyticsDays]=useState(30);
  const [analytics,setAnalytics]=useState(null);
  const [analyticsLoading,setAnalyticsLoading]=useState(false);
  const [analyticsError,setAnalyticsError]=useState("");
  const [detailMember,setDetailMember]=useState(null);
  const [statusTarget,setStatusTarget]=useState(null);
  const [statusReason,setStatusReason]=useState("");
  const [auditFilter,setAuditFilter]=useState("all");
  const loadAnalytics=useCallback(async()=>{
    setAnalyticsLoading(true);setAnalyticsError("");
    try{const {data}=await api.get("/admin/analytics",{params:{days:analyticsDays}});setAnalytics(data);}
    catch(err){setAnalyticsError(err.response?.data?.message||"Unable to load analytics.");}
    finally{setAnalyticsLoading(false);}
  },[analyticsDays]);
  useEffect(()=>{if(activeTab==="analytics")loadAnalytics();},[activeTab,loadAnalytics]);
  const loadOperations=useCallback(async()=>{
    setOpsLoading(true);setOpsError("");
    try{const {data}=await api.get("/admin/operations");setOperations(data);}
    catch(err){setOpsError(err.response?.data?.message||"Unable to load operational data.");}
    finally{setOpsLoading(false);}
  },[]);
  const [pending, setPending] = useState([]);
  const [members, setMembers] = useState([]);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [memberPage, setMemberPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [memberStatus, setMemberStatus] = useState("all");

  const [selectedMember, setSelectedMember] = useState(null);
  const [reviewReason, setReviewReason] = useState("");

  const [loading, setLoading] = useState(true);
  const [membersLoading, setMembersLoading] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [statsResult, pendingResult] = await Promise.all([
        api.get("/admin/stats"),
        api.get("/admin/profiles/pending"),
      ]);

      setStats(statsResult.data.stats);
      setPending(pendingResult.data.members || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load administrator data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const loadMembers = useCallback(async () => {
    setMembersLoading(true);

    try {
      const { data } = await api.get("/admin/members", {
        params: {
          page: memberPage,
          search: debouncedSearch,
          status: memberStatus,
          plan: memberPlan,
          identity,
          sort: memberSort,
        },
      });

      setMembers(data.members || []);
      setMemberTotal(data.pagination?.total || 0);
      setPages(Math.max(1, data.pagination?.pages || 1));
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load members."
      );
    } finally {
      setMembersLoading(false);
    }
  }, [memberPage, debouncedSearch, memberStatus, memberPlan, identity, memberSort]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setMemberPage(1);
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (activeTab === "members") {
      loadMembers();
    }
  }, [activeTab, loadMembers]);

  useEffect(()=>{if(["operations","audit"].includes(activeTab))loadOperations();},[activeTab,loadOperations]);

  const refreshAll = async () => {
    await loadOverview();
    if (activeTab === "members") await loadMembers();
    if (["operations","audit"].includes(activeTab)) await loadOperations();
    if(activeTab==="analytics")await loadAnalytics();
  };

  const review = async (member, decision) => {
    if (busyId) return;

    if (decision === "reject" && !reviewReason.trim()) {
      setError("Enter a rejection reason first.");
      return;
    }

    if (
      !window.confirm(
        `${decision === "approve" ? "Approve" : "Reject"} ${
          member.profile.displayName || member.name
        }?`
      )
    ) {
      return;
    }

    setBusyId(member.id);
    setError("");
    setNotice("");

    try {
      const { data } = await api.patch(
        `/admin/profiles/${member.profile.id}/review`,
        {
          decision,
          reason: reviewReason.trim(),
        }
      );

      setNotice(data.message);
      setSelectedMember(null);
      setReviewReason("");
      await loadOverview();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to review the profile."
      );
    } finally {
      setBusyId("");
    }
  };

  const changeStatus = async (member) => {
    if (busyId) return;

    const nextStatus = !member.isActive;

    const reason = statusReason.trim();
    if (!nextStatus && !reason) {setError("Suspension reason is required.");return;}

    setBusyId(member.id);
    setError("");
    setNotice("");

    try {
      const { data } = await api.patch(
        `/admin/members/${member.id}/status`,
        {
          isActive: nextStatus,
          reason,
        }
      );

      setNotice(data.message);
      setStatusTarget(null);setStatusReason("");
      await Promise.all([loadMembers(), loadOverview()]);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update the account."
      );
    } finally {
      setBusyId("");
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/signin", { replace: true });
    } catch {
      setError("Unable to sign out.");
    }
  };

  const switchTab = (id) => {
    setActiveTab(id);
    setMobileMenu(false);
    setError("");
    setNotice("");
  };

  return (
    <div className="ll-shell min-h-screen bg-dark text-white">

      {/* MOBILE HEADER */}
      <header className="flex h-18 items-center justify-between border-b border-white/10 bg-[#17111f] px-5 lg:hidden">
        <span className="flex items-center gap-2 font-heading text-xl font-bold">
          <FaHeart className="text-brand" />
          LastLink Admin
        </span>

        <button
          type="button"
          onClick={() => setMobileMenu(true)}
          aria-label="Open admin menu"
        >
          <FaBars size={22} />
        </button>
      </header>

      {mobileMenu && (
        <button
          type="button"
          aria-label="Close admin menu"
          className="fixed inset-0 z-40 bg-black/70 lg:hidden"
          onClick={() => setMobileMenu(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`ll-sidebar fixed inset-y-0 left-0 z-50 flex w-70 flex-col border-r border-white/10 bg-[#17111f] transition-transform lg:translate-x-0 ${
          mobileMenu
            ? "translate-x-0"
            : "-translate-x-full"
        }`}
      >
        <div className="flex h-22 items-center justify-between border-b border-white/10 px-6">
          <div className="flex items-center gap-3">
            <span className="ll-brandmark"><FaHeart/></span>

            <div>
              <h1 className="font-heading text-xl font-extrabold">
                Last<span className="text-brand">Link</span>
              </h1>
              <p className="text-[10px] uppercase tracking-widest text-gray-500">
                Administration
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenu(false)}
            className="lg:hidden"
            aria-label="Close menu"
          >
            <FaTimes />
          </button>
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-7">
          <p className="mb-5 px-4 text-[11px] font-bold uppercase tracking-widest text-gray-600">
            Management
          </p>

          {navigation.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => switchTab(item.id)}
                aria-current={active ? "page" : undefined}
                className={`flex w-full items-center gap-4 rounded-xl px-4 py-3.5 text-left text-sm font-semibold transition ${
                  active
                    ? "ll-nav-active bg-brand/15 text-brand-light"
                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon size={17} />
                {item.title}

                {item.id === "pending" && pending.length > 0 && (
                  <span className="ml-auto rounded-full bg-brand px-2 py-0.5 text-[10px] text-white">
                    {pending.length}
                  </span>
                )}
              </button>
            );
          })}

          <Link
            to="/dashboard"
            className="mt-8 flex items-center gap-4 rounded-xl px-4 py-3.5 text-sm text-gray-500 hover:bg-white/5"
          >
            <FaArrowLeft />
            Member Website
          </Link>
        </nav>

        <div className="border-t border-white/10 p-5">
          <div className="mb-4 rounded-xl bg-white/5 p-4">
            <p className="truncate text-sm font-semibold">
              {user?.name}
            </p>
            <p className="mt-1 truncate text-xs text-gray-500">
              {user?.email}
            </p>
            <span className="mt-3 inline-flex items-center gap-2 text-xs text-brand-light">
              <FaShieldAlt />
              Administrator
            </span>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-gray-400 hover:bg-red-500/10 hover:text-red-300"
          >
            <FaSignOutAlt />
            Sign Out
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="lg:ml-70">
        <div className="ll-topbar border-b border-white/10 px-5 py-6 sm:px-8 xl:px-12">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-heading text-2xl font-bold">
                {navigation.find((n) => n.id === activeTab)?.title}
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                LastLink Management Portal
              </p>
            </div>

            <button
              type="button"
              disabled={loading || membersLoading || opsLoading || analyticsLoading}
              onClick={refreshAll}
              className="flex items-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-sm text-gray-300 hover:border-brand/40 disabled:opacity-50"
            >
              <FaSyncAlt className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>
        </div>

        <main className="mx-auto max-w-7xl space-y-7 px-5 py-8 sm:px-8 xl:px-12">

          {error && (
            <div role="alert" className="rounded-xl border border-red-500/25 bg-red-500/10 p-4 text-sm text-red-300">
              <FaExclamationTriangle className="mr-2 inline" />
              {error}
            </div>
          )}

          {notice && (
            <div role="status" className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-300">
              <FaCheck className="mr-2 inline" />
              {notice}
            </div>
          )}

          {/* OVERVIEW */}
          {activeTab === "overview" && (
            <>
              <section className="ll-hero rounded-3xl p-7 sm:p-9">
                <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand-light">
                  <FaShieldAlt />
                  Administration Center
                </span>

                <h2 className="mt-4 font-heading text-3xl font-bold">
                  Welcome back, {user?.name?.split(" ")[0]}!
                </h2>

                <p className="mt-3 max-w-xl text-sm leading-7 text-gray-300">
                  Monitor member activity, review new
                  profiles and manage the LastLink community.
                </p>
              </section>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                  title="Total Members"
                  value={stats?.totalUsers}
                  icon={FaUsers}
                />
                <StatCard
                  title="Active Members"
                  value={stats?.activeUsers}
                  icon={FaUserCheck}
                />
                <StatCard
                  title="Pending Reviews"
                  value={stats?.pendingProfiles}
                  icon={FaUserClock}
                />
                <StatCard
                  title="Active Matches"
                  value={stats?.totalMatches}
                  icon={FaHeart}
                />
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <section className={cardStyle}>
                  <h3 className="font-heading text-xl font-bold">
                    Profile Moderation
                  </h3>

                  <p className="mt-2 text-sm text-gray-400">
                    Manage pending profile approvals.
                  </p>

                  <div className="mt-6 flex items-center justify-between rounded-xl bg-white/5 p-5">
                    <span className="text-sm">Pending approval</span>
                    <strong className="text-2xl text-brand-light">
                      {stats?.pendingProfiles ?? "—"}
                    </strong>
                  </div>

                  <button
                    onClick={() => switchTab("pending")}
                    className="mt-5 w-full ll-primary rounded-xl px-5 py-3.5 text-sm font-semibold hover:bg-brand-dark"
                  >
                    Review Profiles
                  </button>
                </section>

                <section className={cardStyle}>
                  <h3 className="font-heading text-xl font-bold">
                    Membership Distribution
                  </h3>

                  <div className="mt-6 space-y-4">
                    {["free", "plus", "vip"].map((plan) => (
                      <div
                        key={plan}
                        className="flex items-center justify-between rounded-xl bg-white/5 px-5 py-4"
                      >
                        <span className="flex items-center gap-3 text-sm capitalize">
                          <FaCrown className="text-brand" />
                          {plan} Members
                        </span>
                        <strong>
                          {stats?.memberships?.[plan] ?? "—"}
                        </strong>
                      </div>
                    ))}
                  </div>

                  <p className="mt-5 text-xs leading-6 text-gray-500">
                    Counts reflect stored member plans, including trials and expired plans.
                  </p>
                </section>
              </div>
            </>
          )}

          {/* PROFILE REVIEWS */}
          {activeTab === "pending" && (
            <section className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-heading text-2xl font-bold">
                    Pending Profile Reviews
                  </h3>
                  <p className="mt-2 text-sm text-gray-400">
                    Review each profile before making it discoverable.
                  </p>
                </div>

                <span className="rounded-full border border-brand/20 bg-brand/10 px-4 py-2 text-sm text-brand-light">
                  {pending.length} in current review queue
                </span>
              </div>

              {loading ? (
                <p className="py-12 text-center text-gray-400">
                  <FaSpinner className="mr-3 inline animate-spin" />
                  Loading reviews...
                </p>
              ) : pending.length === 0 ? (
                <div className={`${cardStyle} py-16 text-center`}>
                  <FaUserCheck className="mx-auto text-4xl text-emerald-400" />
                  <h3 className="mt-5 font-heading text-xl font-bold">
                    All caught up!
                  </h3>
                  <p className="mt-3 text-sm text-gray-400">
                    There are no pending completed profiles.
                  </p>
                </div>
              ) : (
                <div className="grid gap-5 lg:grid-cols-2">
                  {pending.map((member) => (
                    <article key={member.id} className={cardStyle}>
                      <div className="flex items-start gap-4">
                        <Avatar member={member} size="large" />

                        <div className="min-w-0 flex-1">
                          <h4 className="font-heading text-lg font-bold">
                            {member.profile?.displayName || member.name}
                          </h4>

                          <p className="mt-1 truncate text-xs text-gray-400">
                            {member.email}
                          </p>

                          <p className="mt-2 text-xs text-brand-light">
                            {member.profile?.completionPercentage}% complete
                          </p>
                        </div>

                        <span className="rounded-full bg-yellow-500/10 px-3 py-1.5 text-[11px] text-yellow-300">
                          Pending
                        </span>
                      </div>

                      <p className="mt-5 line-clamp-3 text-sm leading-7 text-gray-400">
                        {member.profile?.bio || "No bio provided."}
                      </p>

                      <div className="mt-5 flex flex-wrap gap-2">
                        {member.profile?.photos?.slice(0, 4).map((photo) => (
                          <img
                            key={photo.id}
                            src={photo.url}
                            alt="Submitted profile"
                            className="h-20 w-17 rounded-lg object-cover"
                          />
                        ))}
                      </div>

                      <div className="mt-6 grid grid-cols-3 gap-2">
                        <button
                          onClick={() => {
                            setSelectedMember(member);
                            setReviewReason("");
                          }}
                          className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-3 py-3 text-xs hover:bg-white/5"
                        >
                          <FaEye />
                          Review
                        </button>

                        <button
                          disabled={Boolean(busyId)}
                          onClick={() => review(member, "approve")}
                          className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-3 text-xs font-semibold hover:bg-emerald-700 disabled:opacity-50"
                        >
                          <FaCheck />
                          Approve
                        </button>

                        <button
                          onClick={() => {
                            setSelectedMember(member);
                            setReviewReason("");
                          }}
                          className="flex items-center justify-center gap-2 rounded-xl border border-red-500/30 px-3 py-3 text-xs text-red-300 hover:bg-red-500/10"
                        >
                          <FaBan />
                          Reject
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* MEMBER MANAGEMENT */}
          {activeTab === "members" && (
            <section className={cardStyle}>
              <div className="mb-5 flex items-center justify-between gap-3"><h3 className="font-heading text-xl font-bold">Member directory</h3><span className="text-sm text-gray-300">{memberTotal} matching accounts</span></div>
              <div className="mb-6 flex flex-col gap-4 sm:flex-row">
                <div className="relative flex-1">
                  <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />

                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search name or email..."
                    aria-label="Search members"
                    className="w-full rounded-xl border border-white/10 bg-[#15101d] py-3.5 pl-11 pr-4 text-sm outline-none focus:border-brand"
                  />
                </div>

                <select
                  aria-label="Account status"
                  value={memberStatus}
                  onChange={(e) => {
                    setMemberStatus(e.target.value);
                    setMemberPage(1);
                  }}
                  className="rounded-xl border border-white/10 bg-[#15101d] px-4 py-3 text-sm"
                >
                  <option value="all">All Members</option>
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                </select>
                <select aria-label="Stored membership plan" value={memberPlan} onChange={e=>{setMemberPlan(e.target.value);setMemberPage(1);}} className="rounded-xl border border-white/10 bg-dark px-4 py-3 text-sm"><option value="all">All plans</option><option value="free">Free</option><option value="plus">Plus</option><option value="vip">VIP</option></select>
              </div>

              <div className="mb-4 flex flex-wrap gap-3"><select aria-label="Identity verification" value={identity} onChange={e=>{setIdentity(e.target.value);setMemberPage(1);}} className="rounded-xl border border-white/10 bg-dark p-3 text-sm"><option value="all">All identity statuses</option>{["none","pending","in_review","verified","declined"].map(value=><option key={value} value={value}>{value.replaceAll("_"," ")}</option>)}</select><select aria-label="Sort members" value={memberSort} onChange={e=>{setMemberSort(e.target.value);setMemberPage(1);}} className="rounded-xl border border-white/10 bg-dark p-3 text-sm"><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="name">Name A–Z</option><option value="last_login">Recent login</option></select></div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left">
                  <thead>
                    <tr className="border-b border-white/10 text-xs text-gray-500">
                      <th className="pb-4 font-semibold">Member</th>
                      <th className="pb-4 font-semibold">Plan</th>
                      <th className="pb-4 font-semibold">Profile</th>
                      <th className="pb-4 font-semibold">Account</th><th className="pb-4 font-semibold">Identity</th>
                      <th className="pb-4 text-right font-semibold">
                        Action
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {members.map((member) => (
                      <tr
                        key={member.id}
                        className="border-b border-white/[0.065]"
                      >
                        <td className="py-4">
                          <div className="flex items-center gap-3">
                            <Avatar member={member} />
                            <div>
                              <p className="text-sm font-semibold">
                                {member.name}
                              </p>
                              <p className="mt-1 text-xs text-gray-500">
                                {member.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="py-4 text-sm capitalize">
                          {member.membership?.plan || "free"}
                        </td>

                        <td className="py-4 text-xs capitalize text-gray-400">
                          {member.profile?.moderationStatus || "No profile"}
                        </td>

                        <td className="py-4">
                          <span
                            className={`rounded-full px-3 py-1.5 text-[11px] ${
                              member.isActive
                                ? "bg-emerald-500/10 text-emerald-300"
                                : "bg-red-500/10 text-red-300"
                            }`}
                          >
                            {member.isActive ? "Active" : "Suspended"}
                          </span>
                        </td>

                        <td className="py-4 text-xs capitalize text-gray-300">{member.verificationStatus?.replaceAll("_"," ") || "none"}</td>
                        <td className="py-4 text-right"><button type="button" onClick={()=>setDetailMember(member)} className="mr-2 rounded-lg border border-white/10 px-3 py-2 text-xs">Details</button>
                          <button
                            disabled={Boolean(busyId) || membersLoading}
                            onClick={() => {setStatusTarget(member);setStatusReason("");setError("");}}
                            className={`rounded-lg border px-3 py-2 text-xs font-semibold disabled:opacity-50 ${
                              member.isActive
                                ? "border-red-500/30 text-red-300"
                                : "border-emerald-500/30 text-emerald-300"
                            }`}
                          >
                            {busyId === member.id
                              ? "Updating..."
                              : member.isActive
                              ? "Suspend"
                              : "Activate"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {!membersLoading && members.length === 0 && (
                  <p className="py-12 text-center text-sm text-gray-400">
                    No matching members found.
                  </p>
                )}

                {membersLoading && (
                  <p className="py-5 text-center text-sm text-gray-400">
                    Loading members...
                  </p>
                )}
              </div>

              <div className="mt-6 flex items-center justify-between gap-3">
                <button
                  disabled={memberPage === 1 || membersLoading}
                  onClick={() => setMemberPage((p) => p - 1)}
                  className="rounded-lg border border-white/10 px-4 py-2 text-sm disabled:opacity-30"
                >
                  Previous
                </button>

                <span className="text-xs text-gray-400">
                  Page {memberPage} of {pages}
                </span>

                <button
                  disabled={memberPage >= pages || membersLoading}
                  onClick={() => setMemberPage((p) => p + 1)}
                  className="rounded-lg border border-white/10 px-4 py-2 text-sm disabled:opacity-30"
                >
                  Next
                </button>
              </div>
            </section>
          )}
          {["operations","audit"].includes(activeTab) && <section className="space-y-5">
            {opsError && <p role="alert" className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-red-300">{opsError}<button onClick={loadOperations} className="ml-3 underline">Retry</button></p>}
            {opsLoading ? <p role="status" className="p-8 text-center text-gray-400">Loading operational data…</p> : operations && activeTab==="operations" ? <>
              <div className="ll-hero rounded-3xl p-7"><h3 className="font-heading text-3xl font-bold">Subscription operations</h3><p className="mt-3 text-sm text-gray-300">Provider-verified subscription records and identity verification status.</p></div>
              <div className="grid gap-4 sm:grid-cols-2">{operations.recurring.map(item=><div key={item.currency+item.interval} className={cardStyle}><p className="text-sm text-gray-400">Active recurring contract value / {item.interval}</p><h3 className="mt-3 font-heading text-3xl font-bold">{new Intl.NumberFormat(undefined,{style:"currency",currency:item.currency}).format(item.amountCents/100)}</h3><p className="mt-2 text-xs text-gray-400">{item.count} active subscriptions · not collected revenue</p></div>)}{operations.recurring.length===0 && <p className={cardStyle}>No active provider-verified recurring contracts.</p>}</div>
              <div className="grid gap-5 lg:grid-cols-2"><section className={cardStyle}><h3 className="mb-4 font-heading text-xl font-bold">Subscription status</h3>{operations.subscriptions.length===0?<p className="text-sm text-gray-400">No verified subscriptions recorded.</p>:operations.subscriptions.map(item=><div key={item.tier+item.status} className="flex justify-between border-b border-white/10 py-3 text-sm capitalize"><span>{item.tier} · {item.status.replaceAll("_"," ")}</span><strong>{item.count}</strong></div>)}</section><section className={cardStyle}><h3 className="mb-4 font-heading text-xl font-bold">Identity verification</h3>{operations.verification.length===0?<p className="text-sm text-gray-400">No member accounts.</p>:operations.verification.map(item=><div key={item.status} className="flex justify-between border-b border-white/10 py-3 text-sm capitalize"><span>{item.status.replaceAll("_"," ")}</span><strong>{item.count}</strong></div>)}</section></div>
              </> : operations && activeTab==="audit" ? <section className={cardStyle}><h3 className="font-heading text-xl font-bold">Recent administrator actions</h3><p className="mt-2 text-sm text-gray-400">Latest 30 recorded moderation and account actions.</p><select aria-label="Filter audit actions" value={auditFilter} onChange={e=>setAuditFilter(e.target.value)} className="mt-4 rounded-xl border border-white/10 bg-dark p-3 text-sm"><option value="all">All actions</option>{["profile_approved","profile_rejected","user_suspended","user_activated"].map(value=><option key={value} value={value}>{value.replaceAll("_"," ")}</option>)}</select>{operations.audit.filter(item=>auditFilter==="all"||item.action===auditFilter).length===0?<p className="py-8 text-gray-400">No audit records yet.</p>:operations.audit.filter(item=>auditFilter==="all"||item.action===auditFilter).map(item=><article key={item.id} className="border-b border-white/10 py-4"><div className="flex flex-wrap justify-between gap-2"><strong className="capitalize">{item.action.replaceAll("_"," ")}</strong><time className="text-xs text-gray-400">{new Date(item.createdAt).toLocaleString()}</time></div><p className="mt-2 text-sm text-gray-300">{item.admin} → {item.member}</p>{item.reason && <p className="mt-2 break-words text-sm text-gray-400">{item.reason}</p>}</article>)}</section>:null}
          </section>}
          {activeTab==="analytics" && <section className="space-y-5">
            <div className="ll-hero rounded-3xl p-7"><h3 className="font-heading text-3xl font-bold">Community growth</h3><p className="mt-2 text-sm text-gray-300">Registrations, onboarding and matches · UTC dates</p></div>
            <div className="flex flex-wrap gap-2">{[7,30].map(days=><button key={days} aria-pressed={analyticsDays===days} onClick={()=>setAnalyticsDays(days)} className={analyticsDays===days?"ll-primary rounded-xl px-4 py-2 text-sm":"rounded-xl border border-white/10 px-4 py-2 text-sm"}>Last {days} days</button>)}</div>
            {analyticsError&&<p role="alert" className="text-red-300">{analyticsError}<button onClick={loadAnalytics} className="ml-3 underline">Retry</button></p>}
            {analyticsLoading?<p role="status" className="py-10 text-center">Loading analytics…</p>:!analyticsError&&analytics&&<>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[["Registrations","registrations"],["Matches created","matches"],["Onboarding completed","completed"]].map(([label,key])=><StatCard key={key} title={label} icon={FaChartLine} value={analytics.points.reduce((sum,p)=>sum+p[key],0)}/>)}<StatCard title="Currently active Plus trials" icon={FaCrown} value={analytics.activeTrials}/></div>
              {[["Registrations","registrations"],["Matches created","matches"],["Onboarding completed","completed"]].map(([label,key])=>{const max=Math.max(1,...analytics.points.map(p=>p[key]));return <section key={key} className={cardStyle}><h3 className="font-heading text-xl font-bold">{label}</h3><div className="mt-5 overflow-x-auto"><div className="flex h-44 min-w-[320px] items-end gap-1" role="img" aria-label={label+" daily counts"}>{analytics.points.map(p=><div key={p.day} className="flex h-full flex-1 items-end" title={p.day+": "+p[key]}><div className="w-full rounded-t bg-brand/75" style={{height:(p[key]/max*100)+"%"}}/></div>)}</div><div className="mt-2 flex justify-between text-xs text-gray-400"><span>{analytics.points[0]?.day}</span><span>{analytics.points.at(-1)?.day}</span></div></div><details className="mt-4 text-sm"><summary className="cursor-pointer text-brand-light">View daily values</summary><div className="mt-3 max-h-60 overflow-y-auto">{analytics.points.map(p=><div key={p.day} className="flex justify-between border-b border-white/10 py-2"><span>{p.day}</span><strong>{p[key]}</strong></div>)}</div></details></section>})}
            </>}
          </section>}
          {activeTab === "reports" && <AdminReports/>}
        </main>
      </div>
      {statusTarget&&<div role="dialog" aria-modal="true" aria-label="Confirm account status" className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 p-4"><section className="ll-surface w-full max-w-md rounded-3xl p-6"><h2 className="font-heading text-2xl font-bold">{statusTarget.isActive?"Suspend":"Activate"} account</h2><p className="mt-3 text-sm text-gray-300">{statusTarget.name}</p>{statusTarget.isActive&&<label className="mt-4 block text-sm">Suspension reason<textarea autoFocus maxLength={500} value={statusReason} onChange={e=>setStatusReason(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-dark p-3" rows={3}/></label>}{error&&<p role="alert" className="mt-3 text-sm text-red-300">{error}</p>}<div className="mt-5 flex justify-end gap-3"><button disabled={Boolean(busyId)} onClick={()=>{setStatusTarget(null);setError("");}} className="rounded-xl border border-white/10 px-4 py-3">Cancel</button><button disabled={Boolean(busyId)||(statusTarget.isActive&&!statusReason.trim())} onClick={()=>changeStatus(statusTarget)} className="ll-primary rounded-xl px-4 py-3 disabled:opacity-50">{busyId?"Updating…":"Confirm"}</button></div></section></div>}
      {detailMember&&<div role="dialog" aria-modal="true" aria-label="Member details" className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 p-4"><section className="ll-surface w-full max-w-md rounded-3xl p-6"><div className="flex justify-between"><Avatar member={detailMember} size="large"/><button onClick={()=>setDetailMember(null)} aria-label="Close details"><FaTimes/></button></div><h2 className="mt-4 font-heading text-2xl font-bold">{detailMember.name}</h2><p className="break-all text-sm text-gray-400">{detailMember.email}</p><dl className="mt-5 space-y-3 text-sm">{[["Stored membership",detailMember.membership?.plan||"free"],["Identity",detailMember.verificationStatus||"none"],["Profile",detailMember.profile?.moderationStatus||"No profile"],["Joined",detailMember.createdAt?new Date(detailMember.createdAt).toLocaleDateString():"—"],["Last login",detailMember.lastLoginAt?new Date(detailMember.lastLoginAt).toLocaleString():"—"]].map(([label,value])=><div key={label} className="flex justify-between gap-3 border-b border-white/10 pb-2"><dt className="text-gray-400">{label}</dt><dd className="text-right capitalize">{value}</dd></div>)}</dl></section></div>}

      {/* PROFILE REVIEW MODAL */}
      {selectedMember && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Review member profile"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/10 bg-[#211a2c] p-6 sm:p-8">
            <div className="mb-6 flex items-center justify-between gap-4">
              <h2 className="font-heading text-2xl font-bold">
                Profile Review
              </h2>

              <button
                onClick={() => setSelectedMember(null)}
                aria-label="Close profile review"
                className="rounded-lg p-2 text-gray-400 hover:text-white"
              >
                <FaTimes />
              </button>
            </div>

            <h3 className="font-heading text-xl font-semibold">
              {selectedMember.profile?.displayName}
            </h3>

            <p className="mt-2 text-sm text-gray-400">
              {selectedMember.email}
            </p>

            <p className="mt-5 whitespace-pre-line text-sm leading-7 text-gray-300">
              {selectedMember.profile?.bio}
            </p>

            <div className="mt-5 space-y-2 text-sm text-gray-400">
              <p>
                Occupation: {selectedMember.profile?.occupation || "—"}
              </p>
              <p>
                Education: {selectedMember.profile?.education || "—"}
              </p>
              <p>
                Location: {[
                  selectedMember.profile?.location?.city,
                  selectedMember.profile?.location?.country,
                ].filter(Boolean).join(", ")}
              </p>
              <p>
                Interests: {selectedMember.profile?.interests?.join(", ") || "—"}
              </p>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {selectedMember.profile?.photos?.map((photo) => (
                <img
                  key={photo.id}
                  src={photo.url}
                  alt="Member submitted photo"
                  className="aspect-[4/5] w-full rounded-xl object-cover"
                />
              ))}
            </div>

            <label className="mt-7 block text-sm font-semibold text-gray-300">
              Review Reason
              <textarea
                rows={3}
                maxLength={500}
                value={reviewReason}
                onChange={(e) => setReviewReason(e.target.value)}
                placeholder="Required when rejecting a profile..."
                className="mt-3 w-full rounded-xl border border-white/10 bg-[#15101d] p-4 text-sm outline-none focus:border-brand"
              />
            </label>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                disabled={Boolean(busyId)}
                onClick={() => review(selectedMember, "approve")}
                className="rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-bold hover:bg-emerald-700 disabled:opacity-50"
              >
                <FaCheck className="mr-2 inline" />
                Approve
              </button>

              <button
                disabled={Boolean(busyId)}
                onClick={() => review(selectedMember, "reject")}
                className="rounded-xl bg-red-600 px-5 py-3.5 text-sm font-bold hover:bg-red-700 disabled:opacity-50"
              >
                <FaBan className="mr-2 inline" />
                Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
