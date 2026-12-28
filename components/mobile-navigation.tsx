"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
export default function MobileNavigation(){
 const [open,setOpen]=useState(false);
 useEffect(()=>{if(!open)return;const close=(event:KeyboardEvent)=>{if(event.key==="Escape")setOpen(false);};document.body.style.overflow="hidden";window.addEventListener("keydown",close);return()=>{document.body.style.overflow="";window.removeEventListener("keydown",close);};},[open]);
 return <div className="mobile-navigation">
  <button type="button" className={"mobile-menu-trigger"+(open?" is-open":"")} aria-label={open?"Close navigation":"Open navigation"} aria-expanded={open} aria-controls="venro-mobile-menu" onClick={()=>setOpen(value=>!value)}>
   <span/><span/><span/>
  </button>
  {open&&<div className="mobile-menu-layer" id="venro-mobile-menu">
   <button className="mobile-menu-backdrop" type="button" aria-label="Close navigation" onClick={()=>setOpen(false)}/>
   <nav className="mobile-menu-panel" aria-label="Mobile navigation">
    <div className="mobile-menu-top"><span className="eyebrow">VÉNRO / EXPLORE</span><button type="button" onClick={()=>setOpen(false)}>CLOSE ×</button></div>
    <div className="mobile-menu-links">
     <Link href="/shop" onClick={()=>setOpen(false)}><span>01</span>SHOP<em>↗</em></Link>
     <Link href="/#collections" onClick={()=>setOpen(false)}><span>02</span>COLLECTIONS<em>↗</em></Link>
     <Link href="/#manifesto" onClick={()=>setOpen(false)}><span>03</span>MANIFESTO<em>↗</em></Link>
     <Link href="/saved" onClick={()=>setOpen(false)}><span>04</span>SAVED PIECES<em>↗</em></Link>
     <Link href="/account" onClick={()=>setOpen(false)}><span>05</span>ACCOUNT<em>↗</em></Link>
     <Link href="/cart" onClick={()=>setOpen(false)}><span>06</span>YOUR BAG<em>↗</em></Link>
    </div>
    <div className="mobile-menu-foot"><span>BEYOND THE ORDINARY</span><span>VÉNRO / 001</span></div>
   </nav>
  </div>}
 </div>;
}
