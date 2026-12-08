import {useCallback,useEffect,useState} from "react";
import {Link} from "react-router-dom";
import {FaHeart,FaCompass,FaComments,FaUserCircle,FaCrown,FaArrowRight,FaRegHeart,FaShieldAlt,FaCamera,FaCheckCircle,FaRedoAlt,FaMapMarkerAlt,FaEnvelope,FaSlidersH} from "react-icons/fa";
import {useAuth} from "../../context/AuthContext";
import {profileAPI,subscriptionAPI,discoverAPI,messageAPI} from "../../api/axios";

function Avatar({src,name,size="h-16 w-16"}){
 return <span className={"flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-brand/25 bg-brand/10 "+size}>{src?<img src={src} alt={name||""} loading="lazy" className="h-full w-full object-cover"/>:<FaUserCircle aria-hidden="true" className="text-3xl text-brand-light"/>}</span>;
}
function SectionHeading({title,description,to,label="View all"}){
 return <div className="mb-5 flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-heading text-xl font-bold">{title}</h2>{description&&<p className="mt-1 text-sm text-gray-400">{description}</p>}</div>{to&&<Link to={to} className="inline-flex items-center gap-2 text-sm font-semibold text-brand-light">{label}<FaArrowRight size={11}/></Link>}</div>;
}
function Stat({icon:Icon,label,value,to,loading}){
 return <Link to={to} className="ll-surface ll-lift flex min-w-0 items-center gap-3 rounded-2xl p-4"><span className="ll-dashboard-icon"><Icon/></span><span className="min-w-0 flex-1"><span className="block text-xs text-gray-400">{label}</span><strong className="mt-1 block truncate font-heading text-xl">{loading?"…":value??"—"}</strong></span><FaArrowRight aria-hidden="true" className="shrink-0 text-xs text-brand-light"/></Link>;
}
const shortcuts=[
 [FaCompass,"Discover","Meet someone new","/discover"],
 [FaRegHeart,"Likes you","Explore incoming likes","/likes-received"],
 [FaCamera,"Edit profile","Make a great first impression","/profile"],
 [FaShieldAlt,"Safety & privacy","Manage your boundaries","/safety"]
];
const initial={profile:null,membership:null,matches:null,conversations:null,quota:null};
export default function Dashboard(){
 const {user}=useAuth();
 const [data,setData]=useState(initial),[loading,setLoading]=useState(true),[failed,setFailed]=useState([]);
 const [revision,setRevision]=useState(0);
 const refresh=useCallback(()=>setRevision(v=>v+1),[]);
 useEffect(()=>{
  let active=true;setLoading(true);setFailed([]);
  const requests=[["profile",profileAPI.getMe(),"profile"],["membership",subscriptionAPI.getMe(),"membership"],["matches",discoverAPI.getMatches(),"matches"],["conversations",messageAPI.getConversations(),"conversations"],["quota",discoverAPI.getLikeQuota(),"quota"]];
  Promise.allSettled(requests.map(item=>item[1])).then(results=>{
   if(!active)return;
   const next={...initial},errors=[];
   results.forEach((result,i)=>{const [key,,field]=requests[i];if(result.status==="fulfilled")next[key]=result.value.data[field]??null;else errors.push(key);});
   setData(next);setFailed(errors);setLoading(false);
  });
  return()=>{active=false;};
 },[revision,user?.id]);
 const {profile,membership,matches,conversations,quota}=data;
 const name=profile?.displayName||user?.name||"Member";
 const first=name.trim().split(/\s+/)[0]||"Member";
 const hour=new Date().getHours();
 const greeting=hour<12?"Good morning":hour<18?"Good afternoon":"Good evening";
 const photos=profile?.photos||[],primary=photos.find(p=>p.isPrimary)||photos[0];
 const completion=profile?Math.max(0,Math.min(100,Number(profile.completionPercentage)||0)):null;
 const unread=conversations===null?null:conversations.reduce((sum,c)=>sum+Number(c.unreadCount||0),0);
 const moderation=profile?.moderationStatus;
 const location=[profile?.location?.city,profile?.location?.country].filter(Boolean).join(", ");
 return <main className="ll-dashboard mx-auto max-w-[1440px] space-y-6 px-4 py-5 sm:px-7 xl:px-10">
 <div className="flex items-center justify-between gap-3"><p className="text-xs font-semibold uppercase tracking-[.18em] text-brand-light">Your connection space</p><button type="button" onClick={refresh} disabled={loading} aria-label="Refresh dashboard" className="rounded-xl border border-white/10 p-3 text-gray-300 disabled:opacity-40"><FaRedoAlt className={loading?"animate-spin":""}/></button></div>
 <section className="ll-hero ll-dashboard-hero rounded-3xl p-6 sm:p-9"><div className="relative z-10 max-w-xl"><span className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand/10 px-3 py-1.5 text-xs font-semibold text-brand-light"><FaHeart/> Make meaningful connections</span><h1 className="mt-4 font-heading text-3xl font-extrabold leading-tight sm:text-5xl">{greeting}, <span className="text-brand-light">{first}.</span></h1><p className="mt-4 max-w-md text-sm leading-7 text-gray-300">Make a new connection, discover shared interests, or pick up a conversation where you left off.</p><div className="mt-6 flex flex-wrap gap-3"><Link to="/discover" className="ll-primary inline-flex items-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold"><FaCompass/> Discover people <FaArrowRight size={11}/></Link><Link to="/messages" className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3.5 text-sm font-semibold"><FaComments/> Messages</Link></div></div><div aria-hidden="true" className="ll-dashboard-orbit"><FaHeart/></div></section>
 {failed.length>0&&<div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-dark-card p-4 text-sm text-gray-300"><span>Some account information is unavailable or restricted. Other features remain accessible.</span><button type="button" onClick={refresh} disabled={loading} className="font-semibold text-brand-light">Retry</button></div>}
 <section aria-label="Account overview" className="grid grid-cols-2 gap-3 xl:grid-cols-4"><Stat icon={FaHeart} label="Your matches" value={matches?.length} to="/matches" loading={loading}/><Stat icon={FaComments} label="Unread messages" value={unread} to="/messages" loading={loading}/><Stat icon={FaRegHeart} label="Likes remaining today" value={quota?.unlimited?"Unlimited":quota?.remaining} to="/discover" loading={loading}/><Stat icon={FaCrown} label="Membership" value={membership?.planName} to="/premium" loading={loading}/></section>
 <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
 <div className="min-w-0 space-y-6">
 <section className="ll-surface rounded-3xl p-5 sm:p-6"><SectionHeading title="Your connections" description="Start something meaningful." to="/matches"/>{loading?<p role="status" className="py-5 text-sm text-gray-400">Loading connections…</p>:matches===null?<p className="py-4 text-sm text-gray-400">Connections unavailable.</p>:matches.length===0?<div className="ll-dashboard-empty"><FaHeart className="text-3xl text-brand/70"/><h3 className="font-heading font-bold">Your next connection starts here</h3><p className="text-sm text-gray-400">Send a like to someone you are interested in.</p><Link to="/discover" className="font-semibold text-brand-light">Explore profiles <FaArrowRight className="ml-1 inline text-xs"/></Link></div>:<div className="flex gap-4 overflow-x-auto pb-2">{matches.slice(0,8).map(({matchId,member})=><Link key={matchId} to={"/messages?match="+encodeURIComponent(matchId)} className="w-20 shrink-0 text-center"><Avatar src={member?.primaryPhoto} size="mx-auto h-16 w-16"/><span className="mt-2 block truncate text-xs font-semibold">{member?.displayName||"Member"}</span></Link>)}</div>}</section>
 <section className="ll-surface rounded-3xl p-5 sm:p-6"><SectionHeading title="Recent conversations" description="Keep the conversation going." to="/messages"/>{loading?<p role="status" className="py-4 text-sm text-gray-400">Loading conversations…</p>:conversations===null?<p className="text-sm text-gray-400">Messages are unavailable for your current account access.</p>:conversations.length===0?<div className="ll-dashboard-empty"><FaComments className="text-3xl text-brand/70"/><p className="text-sm text-gray-400">Your mutual matches will appear here.</p><Link to="/matches" className="text-sm font-semibold text-brand-light">View matches</Link></div>:<div className="divide-y divide-white/10">{conversations.slice(0,4).map(c=><Link key={c.matchId} to={"/messages?match="+encodeURIComponent(c.matchId)} className="flex items-center gap-3 py-4"><Avatar src={c.member?.primaryPhoto} size="h-12 w-12"/><span className="min-w-0 flex-1"><strong className="block truncate text-sm">{c.member?.displayName||"Member"}</strong><span className="mt-1 block truncate text-xs text-gray-400">{c.lastMessage?.body||"Open conversation"}</span></span>{c.unreadCount>0?<span className="rounded-full bg-brand-dark px-2 py-1 text-xs font-bold">{c.unreadCount}</span>:<FaArrowRight className="text-xs text-gray-500"/>}</Link>)}</div>}</section>
 <section><SectionHeading title="Explore LastLink"/><div className="grid gap-3 sm:grid-cols-2">{shortcuts.map(([Icon,title,description,to])=><Link key={to} to={to} className="ll-surface ll-lift flex items-center gap-3 rounded-2xl p-4"><span className="ll-dashboard-icon"><Icon/></span><span className="min-w-0 flex-1"><strong className="block text-sm">{title}</strong><span className="mt-1 block text-xs text-gray-400">{description}</span></span><FaArrowRight className="text-xs text-brand-light"/></Link>)}</div></section>
 </div>
 <div className="min-w-0 space-y-6">
 <section className="ll-surface rounded-3xl p-5 sm:p-6"><SectionHeading title="Your profile" to="/profile" label="Edit"/><div className="flex items-center gap-4"><Avatar src={primary?.url} name={name} size="h-20 w-20"/><div className="min-w-0"><h3 className="truncate font-heading text-xl font-bold">{name}</h3>{location&&<p className="mt-1 flex items-center gap-1 text-xs text-gray-400"><FaMapMarkerAlt/>{location}</p>}<p className="mt-2 text-xs text-gray-400">{photos.length} profile photos</p></div></div><div className="mt-6 flex justify-between text-sm"><span className="text-gray-300">Profile completion</span><strong className="text-brand-light">{completion===null?"—":completion+"%"}</strong></div>{completion!==null&&<div role="progressbar" aria-label="Profile completion" aria-valuenow={completion} aria-valuemin={0} aria-valuemax={100} className="mt-3 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-brand to-brand-light" style={{width:completion+"%"}}/></div>}<div className="mt-5 space-y-3 text-sm"><div className="flex items-center justify-between gap-2"><span className="text-gray-400">Profile review</span><span className="capitalize">{moderation||"Unavailable"}</span></div><div className="flex items-center justify-between gap-2"><span className="text-gray-400">Email address</span>{user?.emailVerified?<span className="flex items-center gap-1 text-emerald-300"><FaCheckCircle/> Verified</span>:<span className="text-gray-300">Not verified</span>}</div><Link to="/verify" className="flex items-center justify-between text-brand-light"><span className="flex items-center gap-2"><FaShieldAlt/> Identity verification</span><FaArrowRight size={11}/></Link></div></section>
 <section className={"ll-plan rounded-3xl border border-brand/25 p-6 "+(membership?.plan==="vip"?"ll-plan-vip":"ll-plan-plus")}><FaCrown className="mb-4 text-2xl text-yellow-300"/><p className="text-xs font-semibold uppercase tracking-widest text-brand-light">Your membership</p><h2 className="mt-2 font-heading text-2xl font-bold">{membership?.planName||"Membership"}</h2><p className="mt-2 text-sm text-gray-300">{membership?.isTrial?"Your Plus trial is active.":membership?.isPremium?"Enjoy your active membership benefits.":membership?"Discover what premium membership can unlock.":"View available membership options."}</p>{membership&&<div className="mt-4 space-y-2 text-sm">{[[membership.features?.dailyLikes===null,"Unlimited likes"],[membership.features?.advancedFilters,"Advanced discovery filters"],[membership.features?.messaging,"Messaging access"],[membership.features?.seeLikes,"See who likes you"]].filter(([enabled])=>enabled).map(([,label])=><p key={label} className="flex items-center gap-2 text-gray-300"><FaCheckCircle className="text-brand-light"/>{label}</p>)}</div>}<Link to={membership?.isPremium&&!membership?.isTrial?"/billing":"/premium"} className="ll-primary mt-6 flex items-center justify-center gap-2 rounded-xl p-3.5 text-sm font-semibold">{membership?.isPremium&&!membership?.isTrial?"Manage membership":membership?.isTrial?"View membership":membership?.trialAvailable?"Explore free trial":"Explore premium"}<FaArrowRight size={11}/></Link></section>
 </div></div>
 <footer className="py-5 text-center text-xs text-gray-500">© {new Date().getFullYear()} LastLink · Meaningful connections</footer>
 </main>;
}
