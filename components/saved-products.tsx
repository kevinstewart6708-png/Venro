"use client";
import ProductImage from "@/components/product-image";
import MobileNavigation from "@/components/mobile-navigation";
import Link from "next/link";
import CartIndicator from "@/components/cart-indicator";
import {useEffect,useState} from "react";

export type SavedProduct={slug:string;name:string;category:string|null;image_url:string|null;price_minor:string|null;currency:string};
const KEY="venro:saved-pieces:v1";
const EVENT="venro:saved-pieces";
let accountStatus:boolean|null=null;
let accountSyncPromise:Promise<boolean>|null=null;
function readSaved():SavedProduct[]{
  try{const data=JSON.parse(localStorage.getItem(KEY)??"[]");return Array.isArray(data)?data.filter((x):x is SavedProduct=>Boolean(x&&typeof x.slug==="string"&&typeof x.name==="string")).slice(0,100):[];}catch{return[];}
}
function writeSaved(items:SavedProduct[]){
  try{localStorage.setItem(KEY,JSON.stringify(items));window.dispatchEvent(new Event(EVENT));}catch{/* Saving must never interrupt browsing. */}
}
async function syncAccountSaved():Promise<boolean>{
  if(accountStatus!==null)return accountStatus;
  if(accountSyncPromise)return accountSyncPromise;
  accountSyncPromise=(async()=>{
    const response=await fetch("/api/account/saved",{cache:"no-store"});
    if(response.status===401){accountStatus=false;return false;}
    if(!response.ok)throw new Error("Saved products could not be synced.");
    const data=await response.json();
    const remote=Array.isArray(data.items)?data.items as SavedProduct[]:[];
    const remoteSlugs=new Set(remote.map(item=>item.slug));
    for(const item of readSaved()){
      if(remoteSlugs.has(item.slug))continue;
      const add=await fetch("/api/account/saved",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({slug:item.slug})});
      if(!add.ok&&add.status!==404)throw new Error("A saved product could not be synced.");
    }
    const latest=await fetch("/api/account/saved",{cache:"no-store"});
    if(!latest.ok)throw new Error("Saved products could not be refreshed.");
    const refreshed=await latest.json();
    writeSaved(Array.isArray(refreshed.items)?refreshed.items:remote);
    accountStatus=true;
    return true;
  })().catch(()=>{accountStatus=null;return false;}).finally(()=>{accountSyncPromise=null;});
  return accountSyncPromise;
}
async function updateAccountSaved(slug:string,add:boolean){
  if(!await syncAccountSaved())return;
  const response=await fetch("/api/account/saved",{method:add?"POST":"DELETE",headers:{"content-type":"application/json"},body:JSON.stringify({slug})});
  if(!response.ok)throw new Error("Your saved list could not be updated.");
  const latest=await fetch("/api/account/saved",{cache:"no-store"});
  if(latest.ok){const data=await latest.json();writeSaved(Array.isArray(data.items)?data.items:[]);}
}
export function SaveProductButton({product}:{product:SavedProduct}){
  const [saved,setSaved]=useState(false);
  const [busy,setBusy]=useState(false);
  useEffect(()=>{
    const sync=()=>setSaved(readSaved().some(x=>x.slug===product.slug));
    sync();window.addEventListener(EVENT,sync);window.addEventListener("storage",sync);
    void syncAccountSaved().then(sync);
    return()=>{window.removeEventListener(EVENT,sync);window.removeEventListener("storage",sync);};
  },[product.slug]);
  async function toggle(){
    if(busy)return;
    const exists=readSaved().some(x=>x.slug===product.slug);
    writeSaved(exists?readSaved().filter(x=>x.slug!==product.slug):[product,...readSaved()].slice(0,100));
    setSaved(!exists);setBusy(true);
    try{await updateAccountSaved(product.slug,!exists);}catch{/* The device list remains available if account sync is offline. */}
    finally{setBusy(false);}
  }
  return <button type="button" className="save-piece-button" onClick={()=>void toggle()} aria-pressed={saved} aria-label={saved?"Remove "+product.name+" from saved pieces":"Save "+product.name+" for later"} title={saved?"Saved for later":"Save for later"} disabled={busy}>
    <span aria-hidden="true">{saved?"♥":"♡"}</span><small>{saved?"Saved":"Save"}</small>
  </button>;
}
export default function SavedProducts(){
  const [items,setItems]=useState<SavedProduct[]>([]);
  useEffect(()=>{
    const sync=()=>setItems(readSaved());
    sync();window.addEventListener(EVENT,sync);window.addEventListener("storage",sync);
    void syncAccountSaved().then(sync);
    return()=>{window.removeEventListener(EVENT,sync);window.removeEventListener("storage",sync);};
  },[]);
  function remove(slug:string){
    writeSaved(readSaved().filter(x=>x.slug!==slug));setItems(readSaved());
    void updateAccountSaved(slug,false).catch(()=>{});
  }
  return <main className="shell saved-page">
    <header className="nav saved-nav mobile-nav-public"><Link href="/" className="wordmark">VÉNRO</Link><nav><Link href="/shop">Shop</Link><Link href="/account">Account</Link><CartIndicator/></nav><MobileNavigation/></header>
    <section className="saved-intro"><div className="eyebrow">Your saved list</div><h1 className="serif">Saved pieces.</h1><p className="muted">Keep a shortlist for next time. Sign in to sync it across devices.</p></section>
    {items.length===0?<div className="empty-catalogue"><div className="eyebrow">Your list is empty</div><h2 className="serif">Save a piece<br/>for later.</h2><p>Use the save control on a product to keep it here. Saved pieces sync to your account when you sign in.</p><Link href="/shop" className="cta">Explore the collection</Link></div>:<><div className="saved-count">{items.length.toString().padStart(2,"0")} saved pieces</div><div className="saved-grid">{items.map(item=><article className="saved-card" key={item.slug}><Link href={"/product/"+item.slug} className="saved-image">{item.image_url?<ProductImage src={item.image_url} alt={item.name} fill deliveryWidth={640} sizes="(max-width:760px) 46vw, 24vw" style={{objectFit:"cover"}}/>:<span>V / VÉNRO</span>}</Link><div className="saved-meta"><span>{item.category??"VÉNRO"}</span><button type="button" onClick={()=>remove(item.slug)}>Remove ×</button></div><Link href={"/product/"+item.slug}><h2>{item.name} ↗</h2></Link><p>{item.price_minor?new Intl.NumberFormat("en-NG",{style:"currency",currency:item.currency||"NGN",maximumFractionDigits:0}).format(Number(item.price_minor)/100):"Price pending review"}</p></article>)}</div></>}
  </main>;
}
