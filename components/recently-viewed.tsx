"use client";

import ProductImage from "@/components/product-image";
import Link from "next/link";
import {useEffect,useState} from "react";

export type ViewedProduct={slug:string;name:string;category:string|null;image_url:string|null;price_minor:string|null;currency:string};
const STORAGE_KEY="venro:recently-viewed:v1";
function readViewed():ViewedProduct[]{try{const value=JSON.parse(localStorage.getItem(STORAGE_KEY)??"[]");return Array.isArray(value)?value.filter((item):item is ViewedProduct=>Boolean(item&&typeof item.slug==="string"&&typeof item.name==="string")).slice(0,8):[];}catch{return[];}}

export function RecentlyViewedTracker({product}:{product:ViewedProduct}){
  useEffect(()=>{try{const current=readViewed();const next=[product,...current.filter(item=>item.slug!==product.slug)].slice(0,8);localStorage.setItem(STORAGE_KEY,JSON.stringify(next));window.dispatchEvent(new Event("venro:recently-viewed"));}catch{/* Private browsing or storage restrictions should never block product browsing. */}},[product.slug]);
  return null;
}

export default function RecentlyViewed(){
  const [items,setItems]=useState<ViewedProduct[]>([]);
  useEffect(()=>{const sync=()=>setItems(readViewed());sync();window.addEventListener("venro:recently-viewed",sync);window.addEventListener("storage",sync);return()=>{window.removeEventListener("venro:recently-viewed",sync);window.removeEventListener("storage",sync);};},[]);
  if(items.length===0)return null;
  return <section className="shell recently-viewed" aria-label="Recently viewed products">
    <div className="recently-viewed-head"><div><div className="eyebrow">YOUR VÉNRO HISTORY / 001</div><h2 className="serif">Recently <i>viewed.</i></h2></div><span className="recently-viewed-count">{items.length.toString().padStart(2,"0")} PIECES</span></div>
    <div className="recently-viewed-track">{items.map(item=><Link className="recently-viewed-card" href={"/product/"+item.slug} key={item.slug}><div className="recently-viewed-image">{item.image_url?<ProductImage src={item.image_url} alt={item.name} fill deliveryWidth={560} sizes="(max-width:760px) 42vw, 18vw" style={{objectFit:"cover"}}/>:<span>V / VÉNRO</span>}<span className="recently-viewed-arrow">↗</span></div><div className="recently-viewed-category">{item.category??"VÉNRO"}</div><h3>{item.name}</h3><div className="recently-viewed-price">{item.price_minor?new Intl.NumberFormat("en-NG",{style:"currency",currency:item.currency||"NGN",maximumFractionDigits:0}).format(Number(item.price_minor)/100):"PRICE PENDING REVIEW"}</div></Link>)}</div>
  </section>;
}
