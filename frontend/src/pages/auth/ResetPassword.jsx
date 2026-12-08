import {useState} from "react";
import {Link,useLocation} from "react-router-dom";
import {FaLock,FaEye,FaEyeSlash,FaCheckCircle,FaSpinner} from "react-icons/fa";
import api from "../../api/axios";
import {useAuth} from "../../context/AuthContext";
export default function ResetPassword(){
 const location=useLocation();
 const token=new URLSearchParams(location.hash.slice(1)).get("token")||"";
 const valid=/^[a-f0-9]{64}$/.test(token);
 const {refreshUser}=useAuth();
 const [password,setPassword]=useState(""),[confirm,setConfirm]=useState(""),[show,setShow]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(""),[done,setDone]=useState(false);
 const bytes=new TextEncoder().encode(password).length;
 const acceptable=password.length>=10&&bytes<=72;
 async function submit(event){
  event.preventDefault();if(busy||!valid)return;setError("");
  if(!acceptable||password!==confirm){setError("Enter matching passwords of at least 10 characters and no more than 72 UTF-8 bytes.");return;}
  setBusy(true);
  try{await api.post("/auth/reset-password",{token,password});setPassword("");setConfirm("");setDone(true);window.history.replaceState(window.history.state,"",window.location.pathname+window.location.search);await refreshUser();}
  catch(e){setError(e.response?.data?.message||"Unable to reset your password. Try again or request a new link.");}
  finally{setBusy(false);}
 }
 return <div className="w-full space-y-6"><div className="ll-brandmark">{done?<FaCheckCircle/>:<FaLock/>}</div><div><p className="text-xs font-bold uppercase tracking-widest text-brand-light">Account recovery</p><h1 className="mt-3 font-heading text-4xl font-extrabold">{done?"Password updated":"Create a new password"}</h1><p className="mt-3 text-sm leading-7 text-gray-400">{done?"Your password has been changed. Sign in using your new password.": "Choose a strong, unique password for your LastLink account."}</p></div>
 {done?<Link to="/signin" replace className="ll-primary block rounded-xl p-4 text-center font-semibold">Continue to sign in</Link>:!valid?<div role="alert" className="rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-300">This reset link is missing or invalid. <Link to="/forgot-password" className="mt-3 block font-semibold underline">Request a new link</Link></div>:<form onSubmit={submit} className="space-y-5">{error&&<p role="alert" className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">{error}</p>}<label className="block text-sm font-semibold text-gray-300">New password<span className="relative mt-2 block"><input type={show?"text":"password"} autoComplete="new-password" required minLength={10} maxLength={128} value={password} onChange={e=>setPassword(e.target.value)} className="w-full rounded-xl border border-white/10 bg-white/5 p-4 pr-12 text-white focus:border-brand focus:outline-none"/><button type="button" onClick={()=>setShow(v=>!v)} aria-label={show?"Hide password":"Show password"} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">{show?<FaEyeSlash/>:<FaEye/>}</button></span></label><p className="text-xs text-gray-400">At least 10 characters; maximum 72 UTF-8 bytes.</p><label className="block text-sm font-semibold text-gray-300">Confirm new password<input type={show?"text":"password"} autoComplete="new-password" required value={confirm} maxLength={128} onChange={e=>setConfirm(e.target.value)} className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 p-4 text-white focus:border-brand focus:outline-none"/></label><button disabled={busy||!acceptable||password!==confirm} className="ll-primary flex w-full items-center justify-center gap-2 rounded-xl p-4 font-semibold disabled:opacity-50">{busy&&<FaSpinner className="animate-spin"/>}{busy?"Updating…":"Reset password"}</button><Link to="/forgot-password" className="block text-center text-sm text-brand-light">Request a new recovery link</Link></form>}
 {!done&&<Link to="/signin" className="block text-sm text-gray-400">Back to sign in</Link>}</div>;
}
