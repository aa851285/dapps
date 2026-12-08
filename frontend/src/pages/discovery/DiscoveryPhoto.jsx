import {useRef,useState} from "react";
import {FaHeart,FaTimes,FaChevronLeft,FaChevronRight,FaUserCircle,FaCheckCircle,FaMapMarkerAlt} from "react-icons/fa";
export default function DiscoveryPhoto({member,focus,disabled,onDecision}){
 const photos=[...new Set([member.primaryPhoto,...(member.photos||[]).map(p=>p.url)].filter(Boolean))];
 const [index,setIndex]=useState(0),[offset,setOffset]=useState(0);
 const gesture=useRef(null);
 const current=Math.min(index,Math.max(0,photos.length-1));
 function start(e){if(!focus||disabled||!e.isPrimary||e.button!==0||e.target.closest("button"))return;gesture.current={x:e.clientX,y:e.clientY,id:e.pointerId};e.currentTarget.setPointerCapture(e.pointerId);}
 function move(e){if(gesture.current?.id!==e.pointerId)return;const dx=e.clientX-gesture.current.x,dy=e.clientY-gesture.current.y;if(Math.abs(dx)>Math.abs(dy))setOffset(Math.max(-150,Math.min(150,dx)));}
 function end(e){const g=gesture.current;gesture.current=null;setOffset(0);if(!g||g.id!==e.pointerId||disabled)return;const dx=e.clientX-g.x,dy=e.clientY-g.y;if(Math.abs(dx)>=90&&Math.abs(dx)>Math.abs(dy)*1.5)onDecision(dx>0?"like":"pass");}
 function cancel(){gesture.current=null;setOffset(0);}
 return <div className={"ll-discovery-photo relative overflow-hidden bg-dark-card "+(focus?"ll-swipe-photo":"")} onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={cancel} onLostPointerCapture={cancel}>
 {photos.length?<img draggable={false} src={photos[current]} alt={member.displayName+"'s profile photo "+(current+1)} className="absolute inset-0 h-full w-full select-none object-cover" style={{transform:"translateX("+offset*.18+"px) scale("+(offset?1.04:1)+")"}}/>:<div className="absolute inset-0 grid place-items-center"><FaUserCircle className="text-7xl text-white/20"/></div>}
 <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#110d18] via-transparent to-black/30"/>
 {photos.length>1&&<><div className="absolute inset-x-4 top-4 flex gap-1">{photos.map((photo,i)=><button key={photo} type="button" aria-label={"View photo "+(i+1)} aria-pressed={i===current} onClick={()=>setIndex(i)} className="flex-1 py-2"><span className={"block h-1 rounded-full "+(i===current?"bg-white":"bg-white/35")}/></button>)}</div><button type="button" aria-label="Previous photo" disabled={current===0} onClick={()=>setIndex(i=>Math.max(0,i-1))} className="ll-photo-arrow left-3"><FaChevronLeft/></button><button type="button" aria-label="Next photo" disabled={current===photos.length-1} onClick={()=>setIndex(i=>Math.min(photos.length-1,i+1))} className="ll-photo-arrow right-3"><FaChevronRight/></button></>}
 {Math.abs(offset)>25&&<div aria-hidden="true" className={"pointer-events-none absolute top-16 rounded-xl border-2 px-4 py-2 text-xl font-bold "+(offset>0?"left-5 rotate-[-8deg] border-emerald-300 text-emerald-300":"right-5 rotate-[8deg] border-rose-300 text-rose-300")}>{offset>0?<><FaHeart className="inline"/> LIKE</>:<><FaTimes className="inline"/> PASS</>}</div>}
 <div className="pointer-events-none absolute inset-x-0 bottom-0 p-6"><div className="flex flex-wrap items-center gap-2"><h3 className="font-heading text-3xl font-bold">{member.displayName}{member.age!=null&&<span className="font-normal">, {member.age}</span>}</h3>{member.idVerified&&<FaCheckCircle aria-label="ID verified" className="text-emerald-300"/>}</div>{member.city&&<p className="mt-2 flex items-center gap-2 text-sm text-gray-200"><FaMapMarkerAlt className="text-brand-light"/>{member.city}{member.country?", "+member.country:""}</p>}</div>
 </div>;
}
