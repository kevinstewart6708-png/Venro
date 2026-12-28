"use client";

import ProductImage from "@/components/product-image";
import MobileNavigation from "@/components/mobile-navigation";
import Link from "next/link";
import CartIndicator from "@/components/cart-indicator";
import {useEffect,useState} from "react";

export type SavedProduct={slug:string;name:string;category:string|null;image_url:string|null;price_minor:string|null;currency:string};
const KEY="venro:saved-pieces:v1";
const EVENT="venro:saved-pieces";
function readSaved():SavedProduct[]{try{const data=JSON.parse(localStorage.getItem(KEY)??"[]");return Array.isArray(data)?data.filter((x):x is SavedProduct=>Boolean(x&&typeof x.slug==="string"&&typeof x.name==="string")).slice(0,100):[];}catch{return[];}}
function writeSaved(items:SavedProduct[]){try{localStorage.setItem(KEY,JSON.stringify(items));window.dispatchEvent(new Event(EVENT));}catch{/* Saving must never interrupt browsing. */}}

export function SaveProductButton({product}:{product:SavedProduct}){
  const [saved,setSaved]=useState(false);
  useEffect(()=>{const sync=()=>setSaved(readSaved().some(x=>x.slug===product.slug));sync();window.addEventListener(EVENT,sync);window.addEventListener("storage",sync);return()=>{window.removeEventListener(EVENT,sync);window.removeEventListener("storage",sync);};},[product.slug]);
  function toggle(){const current=readSaved();const exists=current.some(x=>x.slug===product.slug);writeSaved(exists?current.filter(x=>x.slug!==product.slug):[product,...current].slice(0,100));setSaved(!exists);}
  return <button type="button" className="save-piece-button" onClick={toggle} aria-pressed={saved} aria-label={saved?"Remove "+product.name+" from saved pieces":"Save "+product.name+" for later"} title={saved?"Saved for later":"Save for later"}><span aria-hidden="true">{saved?"♥":"♡"}</span><small>{saved?"SAVED":"SAVE"}</small></button>;
}

export default function SavedProducts(){
  const [items,setItems]=useState<SavedProduct[]>([]);
  useEffect(()=>{const sync=()=>setItems(readSaved());sync();window.addEventListener(EVENT,sync);window.addEventListener("storage",sync);return()=>{window.removeEventListener(EVENT,sync);window.removeEventListener("storage",sync);};},[]);
  function remove(slug:string){const next=readSaved().filter(x=>x.slug!==slug);writeSaved(next);setItems(next);}
  return <main className="shell saved-page">
    <header className="nav saved-nav mobile-nav-public"><Link href="/" className="wordmark">VÉNRO</Link><nav><Link href="/shop">SHOP</Link><Link href="/account">ACCOUNT</Link><CartIndicator/></nav><MobileNavigation/></header>
    <section className="saved-intro"><div className="eyebrow">YOUR PRIVATE EDIT / 002</div><h1 className="serif">Saved <i>pieces.</i></h1><p className="muted">A considered shortlist, kept on this device for the next time you return.</p></section>
    {items.length===0?<div className="empty-catalogue"><div className="eyebrow">YOUR EDIT IS OPEN</div><h2 className="serif">Keep what<br/><i>moves you.</i></h2><p>Save a piece from its product page or the collection. Your shortlist stays available on this device.</p><Link href="/shop" className="cta">EXPLORE THE COLLECTION ↗</Link></div>:<><div className="saved-count">{items.length.toString().padStart(2,"0")} SAVED PIECES</div><div className="saved-grid">{items.map(item=><article className="saved-card" key={item.slug}><Link href={"/product/"+item.slug} className="saved-image">{item.image_url?<ProductImage src={item.image_url} alt={item.name} fill deliveryWidth={640} sizes="(max-width:760px) 46vw, 24vw" style={{objectFit:"cover"}}/>:<span>V / VÉNRO</span>}</Link><div className="saved-meta"><span>{item.category??"VÉNRO"}</span><button type="button" onClick={()=>remove(item.slug)}>REMOVE ×</button></div><Link href={"/product/"+item.slug}><h2>{item.name} ↗</h2></Link><p>{item.price_minor?new Intl.NumberFormat("en-NG",{style:"currency",currency:item.currency||"NGN",maximumFractionDigits:0}).format(Number(item.price_minor)/100):"PRICE PENDING REVIEW"}</p></article>)}</div></>}
  </main>;
}
