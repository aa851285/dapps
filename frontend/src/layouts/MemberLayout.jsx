import InstallAppButton from "../components/common/InstallAppButton";
import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { FaHeart, FaHome, FaCompass, FaComments, FaUserCircle, FaCrown, FaCreditCard, FaShieldAlt, FaRegHeart, FaBars, FaTimes, FaSignOutAlt, FaBell } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { messageAPI } from "../api/axios";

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
  ["/safety","Safety & privacy",FaShieldAlt],
];

function Navigation({items=links, onSelect, mobile=false, unreadTotal=0}) {
  return items.map(([to,label,Icon]) => <NavLink key={to} to={to} onClick={onSelect} aria-label={label+(to==="/messages"&&unreadTotal>0?", "+unreadTotal+" unread messages":"")}
    className={({isActive}) => (mobile ? "flex min-w-0 flex-1 flex-col items-center gap-1 rounded-lg px-1 py-2 text-[10px] " : "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ") + (isActive ? "(mobile?"ll-mobile-active":"ll-nav-active")+" bg-brand/15 text-brand-light"" : "text-gray-300 hover:bg-white/5 hover:text-white")}>
    <span className="relative shrink-0"><Icon aria-hidden="true" className={mobile?"text-xl":"text-lg"}/>{to==="/messages"&&unreadTotal>0&&<span aria-hidden="true" className="absolute -right-3 -top-2 rounded-full bg-brand-dark px-1 text-[9px] font-bold text-white">{unreadTotal>99?"99+":unreadTotal}</span>}</span><span className="truncate">{label}</span>
  </NavLink>);
}

export default function MemberLayout() {
  const {user,logout}=useAuth();
  const location=useLocation();
  const navigate=useNavigate();
  const [open,setOpen]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [notificationsOpen,setNotificationsOpen]=useState(false);
  const [unread,setUnread]=useState([]);
  const [notificationStatus,setNotificationStatus]=useState("loading");
  useEffect(()=>{
    let active=true, running=false;
    async function refresh(){
      if(running || document.visibilityState === "hidden")return;
      running=true;
      try{const {data}=await messageAPI.getConversations();if(active){setUnread((data.conversations || []).filter(item=>item.unreadCount>0));setNotificationStatus("ready");}}
      catch(err){if(active){setUnread([]);setNotificationStatus(err.response?.status===403?"restricted":"unavailable");}}
      finally{running=false;}
    }
    refresh();
    const timer=window.setInterval(refresh,60000);
    window.addEventListener("focus",refresh);
    return ()=>{active=false;window.clearInterval(timer);window.removeEventListener("focus",refresh);};
  },[location.pathname,notificationsOpen,user?.id]);
  const unreadTotal=unread.reduce((sum,item)=>sum+Number(item.unreadCount || 0),0);
  useEffect(()=>{setOpen(false);setNotificationsOpen(false);},[location.pathname]);
  useEffect(()=>{
    if(!open && !notificationsOpen) return;
    const close=(e)=>{if(e.key==="Escape"){setOpen(false);setNotificationsOpen(false);}};
    window.addEventListener("keydown",close);
    return ()=>window.removeEventListener("keydown",close);
  },[open,notificationsOpen]);
  async function signOut(){
    if(busy)return;
    setBusy(true);setError("");
    try{await logout();navigate("/signin",{replace:true});}
    catch{setError("Unable to sign out. Please retry.");}
    finally{setBusy(false);}
  }
  const title=links.find(([to])=>to===location.pathname)?.[1] || "LastLink";
  return <div className="ll-shell min-h-screen bg-dark text-white">
    <a href="#member-content" className="sr-only focus:not-sr-only focus:fixed focus:z-[90] focus:bg-dark-card focus:p-3">Skip to content</a>
    <aside className="ll-sidebar fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-white/10 bg-[#17111f] lg:flex">
      <Link to="/dashboard" className="flex items-center gap-3 px-6 py-7 font-heading text-2xl font-bold"><span className="ll-brandmark"><FaHeart/></span><span>Last<span className="text-brand-light">Link</span><span className="block text-[10px] font-medium tracking-wider text-gray-400">MEANINGFUL CONNECTIONS</span></span></Link>
      <nav aria-label="Member navigation" className="flex-1 space-y-1 overflow-y-auto px-3"><Navigation unreadTotal={unreadTotal}/></nav>
      <div className="space-y-3 border-t border-white/10 p-4">
        <Link to="/profile" className="ll-surface flex items-center gap-3 rounded-xl p-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand/20 font-bold text-brand-light">{(user?.name || "M").charAt(0).toUpperCase()}</span><span className="min-w-0"><span className="block truncate text-sm font-semibold">{user?.name || "Your account"}</span><span className="block text-xs text-gray-400">View your profile</span></span></Link>
        <Link to="/billing" className="block text-xs capitalize text-brand-light">Manage membership</Link><InstallAppButton/>
        <button onClick={signOut} disabled={busy} className="flex items-center gap-3 text-sm text-gray-300 hover:text-white disabled:opacity-50"><FaSignOutAlt/>{busy?"Signing out…":"Sign out"}</button>
        {error && <p role="alert" className="text-xs text-red-300">{error}</p>}
      </div>
    </aside>
    <div className="min-w-0 lg:ml-60">
      <header className="ll-topbar flex items-center justify-between gap-3 border-b border-white/10 px-4 py-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3"><FaHeart className="text-brand lg:hidden"/><span className="min-w-0"><span className="hidden text-[10px] font-medium uppercase tracking-widest text-gray-400 sm:block">Your LastLink space</span><span className="block truncate font-heading text-lg font-bold">{title}</span></span></div>
        <div className="flex items-center gap-3"><button type="button" onClick={()=>{setNotificationsOpen(v=>!v);setOpen(false);}} aria-label={`Notifications${unreadTotal ? `, ${unreadTotal} unread messages` : ""}`} aria-expanded={notificationsOpen} aria-controls="member-notifications" className="relative rounded-xl border border-white/10 p-3 text-gray-300"><FaBell/>{unreadTotal>0 && <span className="absolute -right-1 -top-1 rounded-full bg-brand px-1.5 text-[10px] font-bold text-white">{unreadTotal>99?"99+":unreadTotal}</span>}</button><Link to="/premium" className="ll-primary rounded-full px-3 py-2 text-xs font-semibold"><FaCrown className="mr-1 inline"/> Membership</Link><button type="button" onClick={()=>setOpen(!open)} aria-expanded={open} aria-controls="member-menu" aria-label={open?"Close menu":"Open menu"} className="rounded-lg p-2 lg:hidden">{open?<FaTimes/>:<FaBars/>}</button></div>
      </header>
      {notificationsOpen && <section id="member-notifications" aria-label="Notifications" className="mx-4 mt-3 rounded-2xl border border-white/10 bg-dark-card p-4 sm:ml-auto sm:mr-6 sm:max-w-sm"><div className="flex items-center justify-between"><h2 className="font-heading text-lg font-bold">Unread messages</h2><button type="button" onClick={()=>setNotificationsOpen(false)} aria-label="Close notifications" className="p-2"><FaTimes/></button></div>{notificationStatus==="loading"?<p className="py-4 text-sm text-gray-400">Checking messages…</p>:notificationStatus==="restricted"?<p className="py-4 text-sm text-gray-300">Messaging notifications are unavailable until your account meets the access requirements.</p>:notificationStatus==="unavailable"?<p className="py-4 text-sm text-gray-300">Could not refresh messages. Visit Messages to retry.</p>:unread.length===0?<p className="py-4 text-sm text-gray-400">You are all caught up.</p>:<div className="max-h-64 overflow-y-auto">{unread.map(item=><Link key={item.matchId} to={`/messages?match=${encodeURIComponent(item.matchId)}`} onClick={()=>setNotificationsOpen(false)} className="flex items-center justify-between gap-3 border-b border-white/10 py-3 text-sm"><span className="truncate">{item.member?.displayName || "Member"}</span><span className="shrink-0 text-brand-light">{item.unreadCount} unread</span></Link>)}</div>}<Link to="/messages" onClick={()=>setNotificationsOpen(false)} className="mt-3 block text-sm font-semibold text-brand-light">View all conversations</Link></section>}
      {open && <div id="member-menu" className="border-b border-white/10 bg-[#17111f] p-3 lg:hidden"><nav aria-label="All member pages" className="grid grid-cols-2 gap-1"><Navigation unreadTotal={unreadTotal} onSelect={()=>setOpen(false)}/></nav><div className="mt-3 px-3"><InstallAppButton/></div><button onClick={signOut} disabled={busy} className="mt-3 flex items-center gap-2 p-3 text-sm"><FaSignOutAlt/>{busy?"Signing out…":"Sign out"}</button>{error && <p role="alert" className="p-3 text-red-300">{error}</p>}</div>}
      <div id="member-content" tabIndex={-1} className="member-content min-w-0 pb-24 lg:pb-0"><Outlet/></div>
    </div>
    <nav aria-label="Quick navigation" className="ll-mobile-nav fixed inset-x-0 bottom-0 z-40 flex gap-1 border-t border-white/10 px-2 pt-2 pb-[max(8px,env(safe-area-inset-bottom))] lg:hidden"><Navigation mobile unreadTotal={unreadTotal} items={[[links[0][0],"Home",links[0][2]],links[1],links[2],[links[3][0],"Chat",links[3][2]],[links[5][0],"Profile",links[5][2]]]}/></nav>
  </div>;
}
