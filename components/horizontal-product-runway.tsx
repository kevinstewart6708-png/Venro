"use client";
import ProductImage from "@/components/product-image";
import Link from "next/link";
import {useCallback,useRef,useState} from "react";

type Product={id:string;name:string;slug:string;category:string|null;image_url:string|null;price_minor:string|null;currency:string;price_verified:boolean};

export default function HorizontalProductRunway({products=[]}:{products?:Product[]}){
 const track=useRef<HTMLDivElement>(null);
 const [active,setActive]=useState(0);
 const go=useCallback((index:number)=>{
  const el=track.current;if(!el||!products.length)return;
  const next=Math.max(0,Math.min(products.length-1,index));
  const card=el.children[next] as HTMLElement|undefined;
  if(card)el.scrollTo({left:card.offsetLeft-el.offsetLeft,behavior:"smooth"});
  setActive(next);
 },[products.length]);
 const sync=useCallback(()=>{
  const el=track.current;if(!el)return;
  const cards=Array.from(el.children) as HTMLElement[];
  if(!cards.length)return;
  let nearest=0,dist=Infinity;
  cards.forEach((card,i)=>{const d=Math.abs(card.offsetLeft-el.offsetLeft-el.scrollLeft);if(d<dist){dist=d;nearest=i;}});
  setActive(nearest);
 },[]);
 const money=(p:Product)=>p.price_minor?new Intl.NumberFormat("en-NG",{style:"currency",currency:p.currency||"NGN",maximumFractionDigits:0}).format(Number(p.price_minor)/100):"Price on request";
 if(!products.length)return null;
 return <section className="horizontal-runway shell" aria-label="Browse VÉNRO products">
  <div className="horizontal-runway-head">
   <div><div className="eyebrow">VÉNRO collection</div><h2>Shop the latest</h2></div>
   <div className="horizontal-runway-controls">
    <span>{String(active+1).padStart(2,"0")} / {String(products.length).padStart(2,"0")}</span>
    <button type="button" aria-label="Previous products" onClick={()=>go(active-1)} disabled={active===0}>←</button>
    <button type="button" aria-label="Next products" onClick={()=>go(active+1)} disabled={active===products.length-1}>→</button>
   </div>
  </div>
  <div className="product-slideshow" ref={track} onScroll={sync} tabIndex={0} aria-label="Swipe horizontally to browse products">
   {products.map((p,i)=><article className="product-slide" key={p.id}>
    <Link href={"/product/"+p.slug} className="product-slide-link-card">
     <div className="product-slide-visual">
      {p.image_url?<ProductImage src={p.image_url} alt={p.name} fill priority={i===0} deliveryWidth={760} sizes="(max-width:760px) 76vw, 28vw" style={{objectFit:"contain"}}/>:<span>VÉNRO</span>}
     </div>
     <div className="product-slide-content">
      <span className="product-slide-category">{p.category??"VÉNRO"}</span>
      <h3>{p.name}</h3>
      <p>{money(p)}</p>
     </div>
    </Link>
   </article>)}
  </div>
  <div className="product-slideshow-footer"><span>Swipe to browse</span><div className="product-slide-dots" aria-label="Choose a product">{products.map((p,i)=><button key={p.id} type="button" aria-label={"Go to product "+(i+1)} aria-current={i===active?"true":undefined} className={i===active?"active":""} onClick={()=>go(i)}/>)}</div><Link href="/shop">View all products ↗</Link></div>
 </section>;
}
