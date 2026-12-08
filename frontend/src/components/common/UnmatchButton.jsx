import {useState} from "react";
import api from "../../api/axios";
export default function UnmatchButton({matchId,name,onUnmatched}){
 const [open,setOpen]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState("");
 if(!matchId)return null;
 async function confirm(){if(busy)return;setBusy(true);setError("");try{await api.patch("/safety/matches/"+encodeURIComponent(matchId)+"/unmatch");setOpen(false);onUnmatched?.(matchId);}catch(e){setError(e.response?.data?.message||"Unable to unmatch.");}finally{setBusy(false);}}
 return <div><button type="button" aria-expanded={open} onClick={()=>{setOpen(v=>!v);setError("");}} className="rounded-lg border border-white/15 px-3 py-2 text-xs text-gray-300">Unmatch</button>{open&&<div className="mt-2 rounded-xl border border-white/10 bg-dark-card p-4"><p className="text-sm font-semibold">Unmatch {name||"this member"}?</p><p className="mt-2 text-xs leading-5 text-gray-400">This closes your connection and removes access to the conversation for both members. This cannot be undone.</p>{error&&<p role="alert" className="mt-2 text-xs text-red-300">{error}</p>}<div className="mt-3 flex flex-wrap gap-2"><button disabled={busy} type="button" onClick={()=>setOpen(false)} className="rounded-lg border border-white/10 px-3 py-2 text-xs">Cancel</button><button disabled={busy} type="button" onClick={confirm} className="rounded-lg bg-red-700 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">{busy?"Closing…":"Confirm unmatch"}</button></div></div>}</div>;
}
