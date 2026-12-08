import {useState} from "react";
import {Link} from "react-router-dom";
import {FaEnvelope,FaArrowLeft,FaCheckCircle,FaSpinner} from "react-icons/fa";
import api from "../../api/axios";

export default function ForgotPassword(){
 const [email,setEmail]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState(""),[sent,setSent]=useState(false);
 async function submit(event){
  event.preventDefault();if(busy)return;
  setBusy(true);setError("");
  try{await api.post("/auth/forgot-password",{email:email.trim()});setSent(true);}
  catch(e){setError(e.response?.data?.message||"Unable to request a reset link. Please try again.");}
  finally{setBusy(false);}
 }
 return <div className="w-full space-y-6">
 <Link to="/signin" className="inline-flex items-center gap-2 text-sm text-brand-light"><FaArrowLeft/> Back to sign in</Link>
 <div className="ll-brandmark"><FaEnvelope/></div>
 <div><p className="text-xs font-bold uppercase tracking-widest text-brand-light">Account recovery</p><h1 className="mt-3 font-heading text-4xl font-extrabold">{sent?"Check your inbox":"Forgot your password?"}</h1><p className="mt-3 text-sm leading-7 text-gray-400">{sent?"If an eligible account exists, you will receive an email with a secure reset link. Check your spam folder too.":"Enter your registered email address to request a secure password reset link."}</p></div>
 {error&&<p role="alert" className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">{error}</p>}
 {sent?<div className="ll-surface rounded-2xl p-5"><FaCheckCircle className="mb-3 text-2xl text-emerald-400"/><p role="status" className="text-sm text-gray-300">Request received. Reset links expire after 30 minutes. Allow a few minutes for delivery before requesting another link.</p><button type="button" onClick={()=>{setSent(false);setError("");}} className="mt-4 text-sm font-semibold text-brand-light">Request another link</button></div>:<form onSubmit={submit} className="space-y-5"><label className="block text-sm font-semibold text-gray-300">Email address<input type="email" autoComplete="email" required maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" className="mt-2 w-full rounded-xl border border-white/10 bg-white/5 p-4 text-white focus:border-brand focus:outline-none"/></label><button disabled={busy} className="ll-primary flex w-full items-center justify-center gap-2 rounded-xl p-4 font-semibold disabled:opacity-50">{busy&&<FaSpinner className="animate-spin"/>}{busy?"Requesting…":"Send reset link"}</button></form>}
 <p className="text-xs leading-6 text-gray-500">Need help? <a href="mailto:support@lastlinkdating.com" className="text-brand-light">Contact support</a>.</p>
 </div>;
}
