"use client";
import dynamic from "next/dynamic";
import {useEffect,useRef,useState} from "react";

const RunwayScene=dynamic(()=>import("@/components/runway-scene"),{ssr:false,loading:()=><div className="scroll-runway-loading">PREPARING THE VÉNRO OBJECTS</div>});

export default function ScrollRunway(){
 const section=useRef<HTMLElement>(null);
 const [progress,setProgress]=useState(0);
 useEffect(()=>{
  const node=section.current;if(!node)return;
  let frame=0;
  const update=()=>{
   cancelAnimationFrame(frame);
   frame=requestAnimationFrame(()=>{
    const rect=node.getBoundingClientRect();
    const travel=Math.max(1,rect.height-window.innerHeight);
    const next=Math.max(0,Math.min(1,-rect.top/travel));
    setProgress(current=>Math.abs(current-next)>.004?next:current);
   });
  };
  update();window.addEventListener("scroll",update,{passive:true});window.addEventListener("resize",update);
  return()=>{cancelAnimationFrame(frame);window.removeEventListener("scroll",update);window.removeEventListener("resize",update);};
 },[]);
 const step=Math.min(2,Math.floor(progress*3)+1);
 return <section ref={section} className="scroll-runway" aria-label="VÉNRO three-dimensional product showcase">
  <div className="scroll-runway-sticky">
   <div className="scroll-runway-heading"><span>VÉNRO / OBJECTS IN MOTION</span><strong>Designed to move.</strong><p>Scroll to move through the collection.</p></div>
   <div className="scroll-runway-canvas"><RunwayScene progress={progress} carousel/></div>
   <div className="scroll-runway-footer"><span>0{step} / 03</span><div className="scroll-runway-progress"><i style={{transform:"scaleX("+progress+")"}}/></div><span>SCROLL TO EXPLORE</span></div>
  </div>
 </section>;
}
