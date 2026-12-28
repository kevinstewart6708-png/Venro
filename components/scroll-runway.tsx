"use client";
import Link from "next/link";
import ProductImage from "@/components/product-image";
import {useEffect,useRef,useState} from "react";

type Product={id:string;name:string;slug:string;category:string|null;image_url:string|null;price_minor:string|null;currency:string;price_verified:boolean};

export default function ScrollRunway({products=[]}:{products?:Product[]}){
 const section=useRef<HTMLElement>(null);
 const [active,setActive]=useState(0);
 const [visible,setVisible]=useState(false);
 const count=products.length;
 useEffect(()=>{
  const node=section.current;if(!node||count<2)return;
  const observer=new IntersectionObserver(entries=>setVisible(entries.some(entry=>entry.isIntersecting)),{threshold:.2});
  observer.observe(node);return()=>observer.disconnect();
 },[count]);
 useEffect(()=>{
  if(!visible||count<2||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const timer=window.setInterval(()=>setActive(index=>(index+1)%count),4500);
  return()=>window.clearInterval(timer);
 },[visible,count]);
 const go=(direction:number)=>setActive(index=>(index+direction+count)%count);
 const product=products[active];
 const previous=count?products[(active-1+count)%count]:undefined;
 const next=count?products[(active+1)%count]:undefined;
 const price=product?.price_minor?new Intl.NumberFormat("en-NG",{style:"currency",currency:product.currency||"NGN",maximumFractionDigits:0}).format(Number(product.price_minor)/100):"PRICE ON REQUEST";
 return <section ref={section} className="scroll-runway" aria-label="VÉNRO three-dimensional product showcase">
  <div className="scroll-runway-sticky">
   <div className="scroll-runway-heading"><span>VÉNRO / THE FULL COLLECTION</span><strong>Every piece. In motion.</strong><p>Every available product, shown in a randomized sequence.</p></div>
   <div className="scroll-runway-canvas">
    {product?<div className="collection-3d-stage" key={product.id}>
      {previous&&<Link className="collection-3d-side collection-3d-previous" href={"/product/"+previous.slug} aria-label={"Previous product: "+previous.name}>{previous.image_url?<ProductImage src={previous.image_url} alt={previous.name} fill sizes="24vw" deliveryWidth={600}/>:<span>V / VÉNRO</span>}</Link>}
      <Link className="collection-3d-main" href={"/product/"+product.slug}>
       <div className="collection-3d-image">{product.image_url?<ProductImage src={product.image_url} alt={product.name} fill priority sizes="(max-width:760px) 86vw, 55vw" deliveryWidth={1400}/>:<span>V / VÉNRO</span>}</div>
       <div className="collection-3d-copy"><span>{product.category??"VÉNRO COLLECTION"}</span><strong>{product.name}</strong><small>{price} · VIEW PIECE ↗</small></div>
      </Link>
      {next&&<Link className="collection-3d-side collection-3d-next" href={"/product/"+next.slug} aria-label={"Next product: "+next.name}>{next.image_url?<ProductImage src={next.image_url} alt={next.name} fill sizes="24vw" deliveryWidth={600}/>:<span>V / VÉNRO</span>}</Link>}
     </div>:<div className="scroll-runway-loading">THE COLLECTION IS BEING PREPARED</div>}
   </div>
   <div className="collection-3d-controls"><button type="button" onClick={()=>go(-1)} aria-label="Previous product">←</button><span>{String(active+1).padStart(2,"0")} / {String(count).padStart(2,"0")}</span><button type="button" onClick={()=>go(1)} aria-label="Next product">→</button></div>
   <div className="scroll-runway-footer"><span>VÉNRO / OBJECTS IN MOTION</span><div className="scroll-runway-progress"><i style={{transform:"scaleX("+(count?(active+1)/count:0)+")"}}/></div><span>AUTOPLAY / 4.5 SEC</span></div>
  </div>
 </section>;
}
