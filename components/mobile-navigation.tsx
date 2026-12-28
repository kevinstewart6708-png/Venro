"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
import AccountSignOut from "@/components/sign-out-button";
import ThemeToggle from "@/components/theme-toggle";

export default function MobileNavigation({signedIn=false}:{signedIn?:boolean}){
 const [open,setOpen]=useState(false);
 const [cartCount,setCartCount]=useState(0);
 useEffect(()=>{
  let active=true;
  const load=async()=>{try{const response=await fetch("/api/cart",{cache:"no-store"});const data=await response.json();if(active&&response.ok)setCartCount(Array.isArray(data.items)?data.items.reduce((sum:number,item:{quantity?:number})=>sum+Number(item.quantity??0),0):0);}catch{if(active)setCartCount(0);}};
  void load();window.addEventListener("venro:cart-updated",load);window.addEventListener("storage",load);
  return()=>{active=false;window.removeEventListener("venro:cart-updated",load);window.removeEventListener("storage",load);};
 },[]);
 useEffect(()=>{
  if(!open)return;
  const previous=document.body.style.overflow;
  const close=(event:KeyboardEvent)=>{if(event.key==="Escape")setOpen(false);};
  document.body.style.overflow="hidden";window.addEventListener("keydown",close);
  return()=>{document.body.style.overflow=previous;window.removeEventListener("keydown",close);};
 },[open]);
 return <div className="mobile-navigation">
  <button type="button" className={"mobile-menu-trigger"+(open?" is-open":"")} aria-label={open?"Close navigation":"Open navigation"} aria-expanded={open} aria-controls="venro-mobile-menu" onClick={()=>setOpen(value=>!value)}>
   <span className="mobile-admin-burger" aria-hidden="true"><i/><i/></span><span className="mobile-admin-trigger-label">{open?"CLOSE":"MENU"}</span>
  </button>
  {open&&<div className="mobile-menu-layer" id="venro-mobile-menu">
   <button className="mobile-menu-backdrop" type="button" aria-label="Close navigation" onClick={()=>setOpen(false)}/>
   <nav className="mobile-menu-panel" aria-label="Main navigation">
    <div className="mobile-menu-top"><Link href="/" className="mobile-menu-wordmark" onClick={()=>setOpen(false)}>VÉNRO</Link><button type="button" onClick={()=>setOpen(false)} aria-label="Close menu">CLOSE <span>×</span></button></div>
    <div className="mobile-menu-heading"><span>VÉNRO / EXPLORE</span><span>01 — {signedIn?"07":"08"}</span></div>
    <div className="mobile-menu-links">
     <Link href="/shop" onClick={()=>setOpen(false)}><span>01</span><strong>Shop all</strong><em>↗</em></Link>
     <Link href="/shop?sort=newest" onClick={()=>setOpen(false)}><span>02</span><strong>New arrivals</strong><em>↗</em></Link>
     <Link href="/#collections" onClick={()=>setOpen(false)}><span>03</span><strong>Collections</strong><em>↗</em></Link>
     <Link href="/shop?category=football" onClick={()=>setOpen(false)}><span>04</span><strong>Football</strong><em>↗</em></Link>
     <Link href="/saved" onClick={()=>setOpen(false)}><span>05</span><strong>Saved pieces</strong><em>↗</em></Link>
     {signedIn?<><Link href="/account" onClick={()=>setOpen(false)}><span>06</span><strong>Your account</strong><em>↗</em></Link><div className="mobile-menu-auth-action"><span>07</span><AccountSignOut className="mobile-menu-signout"/></div></>:<><Link href="/account" onClick={()=>setOpen(false)}><span>06</span><strong>Sign in</strong><em>↗</em></Link><Link href="/account?register=1" onClick={()=>setOpen(false)}><span>07</span><strong>Create account</strong><em>↗</em></Link></>}
     <Link href="/cart" onClick={()=>setOpen(false)}><span>{signedIn?"08":"08"}</span><strong>Your bag</strong><b className="mobile-bag-count">{cartCount.toString().padStart(2,"0")}</b><em>↗</em></Link>
    </div>
    <ThemeToggle/><div className="mobile-menu-foot"><Link href="/contact" onClick={()=>setOpen(false)}>NEED HELP? CONTACT US ↗</Link><span>BEYOND THE ORDINARY</span></div>
   </nav>
  </div>}
 </div>;
}
