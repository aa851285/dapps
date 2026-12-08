import {useState} from "react";
import api from "../../api/axios";
export default function BlockMemberButton({userId,name,onBlocked}){
  const [open,setOpen]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  if(!userId)return null;
  async function block(){
    if(busy)return;
    setBusy(true);setError("");
    try{await api.post("/safety/blocks/"+encodeURIComponent(userId));setOpen(false);onBlocked?.(userId);}
    catch(err){setError(err.response?.data?.message||"Unable to block this member.");}
    finally{setBusy(false);}
  }
  return <div className="text-sm"><button type="button" onClick={()=>{setOpen(!open);setError("");}} aria-expanded={open} className="rounded-lg border border-red-400/20 px-3 py-2 text-xs text-red-300 hover:bg-red-500/10">Block member</button>{open&&<div className="mt-3 rounded-xl border border-red-400/20 bg-dark-card p-4"><p className="font-semibold">Block {name||"this member"}?</p><p className="mt-2 text-xs leading-5 text-gray-300">You will no longer appear in each other's discovery or conversations while the block is active. You can unblock them in Safety settings.</p>{error&&<p role="alert" className="mt-2 text-red-300">{error}</p>}<div className="mt-3 flex flex-wrap gap-2"><button disabled={busy} type="button" onClick={()=>setOpen(false)} className="rounded-lg border border-white/15 px-3 py-2">Cancel</button><button disabled={busy} type="button" onClick={block} className="rounded-lg bg-red-700 px-3 py-2 font-semibold text-white disabled:opacity-50">{busy?"Blocking…":"Confirm block"}</button></div></div>}</div>;
}
