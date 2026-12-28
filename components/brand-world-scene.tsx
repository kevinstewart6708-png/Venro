"use client";
import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ErrorInfo, type ReactNode } from "react";
const GarmentScrollCanvas = dynamic(() => import("@/components/garment-scroll-canvas"), { ssr:false, loading:() => null });
function GarmentFallback(){
 return <div className="garment-fallback" aria-hidden="true">
  <div className="garment-fallback-rail"><i/><i/></div>
  <div className="garment-fallback-piece piece-one"><b/><i/><span/></div>
  <div className="garment-fallback-piece piece-two"><b/><i/><span/></div>
  <div className="garment-fallback-piece piece-three"><b/><i/><span/></div>
  <div className="garment-fallback-floor"/>
 </div>;
}
class SceneErrorBoundary extends Component<{children:ReactNode;onError:()=>void},{failed:boolean}> {
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 componentDidCatch(error:Error,info:ErrorInfo){console.error("VÉNRO garment scene unavailable",error,info);this.props.onError();}
 render(){return this.state.failed?null:this.props.children;}
}
export default function BrandWorldScene(){
 const host=useRef<HTMLDivElement>(null);
 const progress=useRef(0);
 const [active,setActive]=useState(false);
 const [reducedMotion,setReducedMotion]=useState(false);
 const [ready,setReady]=useState(false);
 const [failed,setFailed]=useState(false);
 useEffect(()=>{
  const section=host.current?.closest(".brand-world");
  if(!section)return;
  const media=window.matchMedia("(prefers-reduced-motion: reduce)");
  const syncMotion=()=>setReducedMotion(media.matches);
  syncMotion(); media.addEventListener?.("change",syncMotion);
  const measure=()=>{
   const rect=section.getBoundingClientRect();
   const travel=Math.max(1,rect.height-window.innerHeight);
   progress.current=Math.max(0,Math.min(1,-rect.top/travel));
  };
  const observer=new IntersectionObserver(([entry])=>setActive(entry.isIntersecting),{rootMargin:"100px 0px"});
  observer.observe(section); measure();
  window.addEventListener("scroll",measure,{passive:true});
  window.addEventListener("resize",measure,{passive:true});
  return ()=>{
   observer.disconnect(); media.removeEventListener?.("change",syncMotion);
   window.removeEventListener("scroll",measure); window.removeEventListener("resize",measure);
  };
 },[]);
 return <div ref={host} className={"brand-world-canvas"+(ready?" scene-ready":"")} aria-label="VÉNRO three-dimensional garment study">
  {(!ready||failed)&&<GarmentFallback/>}
  <SceneErrorBoundary onError={()=>setFailed(true)}><GarmentScrollCanvas active={active} progress={progress} reducedMotion={reducedMotion} onReady={()=>setReady(true)}/></SceneErrorBoundary>
 </div>;
}
