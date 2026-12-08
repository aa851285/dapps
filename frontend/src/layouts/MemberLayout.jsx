import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { FaHeart, FaHome, FaCompass, FaComments, FaUserCircle, FaCrown, FaCreditCard, FaShieldAlt, FaRegHeart, FaBars, FaTimes, FaSignOutAlt } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";

const links = [
  ["/dashboard","Overview",FaHome],
  ["/discover","Discover",FaCompass],
  ["/matches","Matches",FaHeart],
  ["/messages","Messages",FaComments],
  ["/likes-received","Likes you",FaRegHeart],
  ["/profile","My profile",FaUserCircle],
  ["/premium","Membership",FaCrown],
  ["/billing","Billing",FaCreditCard],
  ["/verify","Verification",FaShieldAlt],
];

function Navigation({items=links, onSelect, mobile=false}) {
  return items.map(([to,label,Icon]) => <NavLink key={to} to={to} onClick={onSelect}
    className={({isActive}) => (mobile ? "flex min-w-0 flex-1 flex-col items-center gap-1 rounded-lg px-1 py-2 text-[10px] " : "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ") + (isActive ? "bg-brand/15 text-brand-light" : "text-gray-300 hover:bg-white/5 hover:text-white")}>
    <Icon aria-hidden="true" className="shrink-0 text-lg"/><span className="truncate">{label}</span>
  </NavLink>);
}

export default function MemberLayout() {
  const {user,logout}=useAuth();
  const location=useLocation();
  const navigate=useNavigate();
  const [open,setOpen]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  useEffect(()=>setOpen(false),[location.pathname]);
  useEffect(()=>{
    if(!open) return;
    const close=(e)=>{if(e.key==="Escape")setOpen(false);};
    window.addEventListener("keydown",close);
    return ()=>window.removeEventListener("keydown",close);
  },[open]);
  async function signOut(){
    if(busy)return;
    setBusy(true);setError("");
    try{await logout();navigate("/signin",{replace:true});}
    catch{setError("Unable to sign out. Please retry.");}
    finally{setBusy(false);}
  }
  const title=links.find(([to])=>to===location.pathname)?.[1] || "LastLink";
  return <div className="min-h-screen bg-dark text-white">
    <a href="#member-content" className="sr-only focus:not-sr-only focus:fixed focus:z-[90] focus:bg-dark-card focus:p-3">Skip to content</a>
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-white/10 bg-[#17111f] lg:flex">
      <Link to="/dashboard" className="flex items-center gap-3 px-6 py-7 font-heading text-2xl font-bold"><FaHeart className="text-brand"/>LastLink</Link>
      <nav aria-label="Member navigation" className="flex-1 space-y-1 overflow-y-auto px-3"><Navigation/></nav>
      <div className="space-y-3 border-t border-white/10 p-4">
        <Link to="/profile" className="block truncate text-sm font-semibold">{user?.name || "Your account"}</Link>
        <Link to="/billing" className="block text-xs capitalize text-brand-light">Manage membership</Link>
        <button onClick={signOut} disabled={busy} className="flex items-center gap-3 text-sm text-gray-300 hover:text-white disabled:opacity-50"><FaSignOutAlt/>{busy?"Signing out…":"Sign out"}</button>
        {error && <p role="alert" className="text-xs text-red-300">{error}</p>}
      </div>
    </aside>
    <div className="min-w-0 lg:ml-60">
      <header className="flex items-center justify-between gap-3 border-b border-white/10 bg-[#17111f] px-4 py-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3"><FaHeart className="text-brand lg:hidden"/><span className="truncate font-heading text-lg font-bold">{title}</span></div>
        <div className="flex items-center gap-3"><Link to="/premium" className="rounded-full border border-brand/30 px-3 py-2 text-xs font-semibold text-brand-light">Membership</Link><button type="button" onClick={()=>setOpen(!open)} aria-expanded={open} aria-controls="member-menu" aria-label={open?"Close menu":"Open menu"} className="rounded-lg p-2 lg:hidden">{open?<FaTimes/>:<FaBars/>}</button></div>
      </header>
      {open && <div id="member-menu" className="border-b border-white/10 bg-[#17111f] p-3 lg:hidden"><nav aria-label="All member pages" className="grid grid-cols-2 gap-1"><Navigation onSelect={()=>setOpen(false)}/></nav><button onClick={signOut} disabled={busy} className="mt-3 flex items-center gap-2 p-3 text-sm"><FaSignOutAlt/>{busy?"Signing out…":"Sign out"}</button>{error && <p role="alert" className="p-3 text-red-300">{error}</p>}</div>}
      <div id="member-content" tabIndex={-1} className="member-content min-w-0 pb-24 lg:pb-0"><Outlet/></div>
    </div>
    <nav aria-label="Quick navigation" className="fixed inset-x-0 bottom-0 z-40 flex border-t border-white/10 bg-[#17111f] px-2 pt-1 pb-[max(8px,env(safe-area-inset-bottom))] lg:hidden"><Navigation mobile items={[links[0],links[1],links[2],links[3],links[5]]}/></nav>
  </div>;
}
