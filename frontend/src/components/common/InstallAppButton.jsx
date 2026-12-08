import {useEffect,useState} from "react";
import {FaDownload} from "react-icons/fa";
let pending=null;
if(typeof window!=="undefined"){
 window.addEventListener("beforeinstallprompt",event=>{event.preventDefault();pending=event;window.dispatchEvent(new Event("lastlink-install-change"));});
 window.addEventListener("appinstalled",()=>{pending=null;window.dispatchEvent(new Event("lastlink-install-change"));});
}
export default function InstallAppButton(){
 const [available,setAvailable]=useState(Boolean(pending));
 const [standalone,setStandalone]=useState(()=>window.matchMedia("(display-mode: standalone)").matches||navigator.standalone===true);
 const [help,setHelp]=useState(false);
 useEffect(()=>{
 const update=()=>{setAvailable(Boolean(pending));setStandalone(window.matchMedia("(display-mode: standalone)").matches||navigator.standalone===true);};
 window.addEventListener("lastlink-install-change",update);window.addEventListener("appinstalled",update);update();
 return()=>{window.removeEventListener("lastlink-install-change",update);window.removeEventListener("appinstalled",update);};
 },[]);
 if(standalone)return null;
 async function install(){if(!pending){setHelp(v=>!v);return;}const event=pending;pending=null;setAvailable(false);try{await event.prompt();await event.userChoice;}catch{setHelp(true);}}
 return <div><button type="button" onClick={install} aria-expanded={!available?help:undefined} className="flex w-full items-center gap-2 rounded-xl border border-brand/30 bg-brand/10 px-3 py-2.5 text-xs font-semibold text-brand-light"><FaDownload/> Install LastLink</button>{help&&<p className="mt-2 text-xs leading-5 text-gray-300">On iPhone, open Safari, tap Share, then Add to Home Screen. On Android or desktop, open your browser menu and choose Install app or Add to home screen if available. Installation requires a supported browser and HTTPS.</p>}</div>;
}
