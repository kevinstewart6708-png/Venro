"use client";
import Link from "next/link";
import ProductImage from "@/components/product-image";
import {useEffect,useRef,useState} from "react";

type Product={id:string;name:string;slug:string;category:string|null;image_url:string|null;price_minor:string|null;currency:string;price_verified:boolean};

export default function ScrollRunway({products=[]}:{products?:Product[]}){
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
    setProgress(current=>Math.abs(current-next)>.003?next:current);
   });
  };
  update();window.addEventListener("scroll",update,{passive:true});window.addEventListener("resize",update);
  return()=>{cancelAnimationFrame(frame);window.removeEventListener("scroll",update);window.removeEventListener("resize",update);};
 },[]);
 const count=products.length;
 const activeIndex=count?Math.min(count-1,Math.floor(progress*count)):0;
 const product=products[activeIndex];
 const previous=count?products[(activeIndex-1+count)%count]:undefined;
 const next=count?products[(activeIndex+1)%count]:undefined;
 const price=product?.price_minor?new Intl.NumberFormat("en-NG",{style:"currency",currency:product.currency||"NGN",maximumFractionDigits:0}).format(Number(product.price_minor)/100):"PRICE ON REQUEST";
 return <section ref={section} className="scroll-runway" aria-label="VÉNRO three-dimensional product showcase">
  <div className="scroll-runway-sticky">
   <div className="scroll-runway-heading"><span>VÉNRO / THE FULL COLLECTION</span><strong>Every piece. In motion.</strong><p>Scroll through the collection. Every available product, in a new order.</p></div>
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
   <div className="scroll-runway-footer"><span>{String(activeIndex+1).padStart(2,"0")} / {String(count).padStart(2,"0")}</span><div className="scroll-runway-progress"><i style={{transform:"scaleX("+progress+")"}}/></div><span>SCROLL TO EXPLORE</span></div>
  </div>
 </section>;
}
