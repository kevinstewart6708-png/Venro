"use client";
import Image from "next/image";
import Link from "next/link";
import {useCallback,useEffect,useRef,useState} from "react";

type Product={id:string;name:string;slug:string;category:string|null;image_url:string;price_minor:string|null;currency:string;price_verified:boolean};
type Slide={id:string;name:string;eyebrow:string;copy:string;image:string;href:string};
const editorial=[
 {name:"Street / Everyday",eyebrow:"01 — THE DAILY UNIFORM",copy:"A sharper point of view on everyday movement."},
 {name:"The Beautiful Game",eyebrow:"02 — FOOTBALL CULTURE",copy:"Made for the energy that never stays on the pitch."},
 {name:"Move With Intent",eyebrow:"03 — PERFORMANCE",copy:"Purposeful design, considered down to the detail."}
];

function cutoutUrl(source:string){
 if(!source.includes("res.cloudinary.com/")||!source.includes("/image/upload/"))return source;
 return source.replace("/image/upload/","/image/upload/e_background_removal/e_trim/c_pad,b_transparent,h_1200,w_1200/f_auto/q_auto/");
}

function ProductCutout({src,alt,priority}:{src:string;alt:string;priority:boolean}){
 const [imageSrc,setImageSrc]=useState(()=>cutoutUrl(src));
 const [failed,setFailed]=useState(false);
 useEffect(()=>{setImageSrc(cutoutUrl(src));setFailed(false);},[src]);
 return <div className="product-slide-visual" aria-label={alt}>
  <div className="product-slide-halo"/>
  <Image src={imageSrc} alt={alt} fill priority={priority} sizes="(max-width:760px) 94vw, 82vw" className="product-slide-image" style={{objectFit:"contain"}} onError={()=>{if(!failed&&imageSrc!==src){setFailed(true);setImageSrc(src);}}}/>
 </div>;
}

export default function HorizontalProductRunway({products=[]}:{products?:Product[]}){
 const slides:Slide[]=products.length?products.map((p,i)=>({id:p.id,name:p.name,eyebrow:String(i+1).padStart(2,"0")+" — "+(p.category??"VÉNRO COLLECTION").toUpperCase(),copy:p.price_verified&&p.price_minor?new Intl.NumberFormat("en-NG",{style:"currency",currency:p.currency??"NGN",maximumFractionDigits:0}).format(Number(p.price_minor)/100):"PRICE PENDING REVIEW",image:p.image_url,href:"/product/"+p.slug})):editorial.map((p,i)=>({...p,id:String(i),image:"",href:"/shop"}));
 const section=useRef<HTMLElement>(null);const track=useRef<HTMLDivElement>(null);const [active,setActive]=useState(0);const [paused,setPaused]=useState(false);
 const go=useCallback((index:number)=>{const el=track.current;if(!el||!slides.length)return;const next=(index+slides.length)%slides.length;const card=el.children[next] as HTMLElement|undefined;if(card)el.scrollTo({left:card.offsetLeft-el.offsetLeft,behavior:"smooth"});setActive(next);},[slides.length]);
 const sync=useCallback(()=>{const el=track.current;if(!el)return;const cards=Array.from(el.children) as HTMLElement[];if(!cards.length)return;let nearest=0,dist=Infinity;cards.forEach((card,i)=>{const d=Math.abs(card.offsetLeft-el.offsetLeft-el.scrollLeft);if(d<dist){dist=d;nearest=i;}});setActive(nearest);},[]);
 useEffect(()=>{if(paused||slides.length<2||typeof window==="undefined"||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;let visible=true;const node=section.current;const observer=node&&"IntersectionObserver" in window?new IntersectionObserver(entries=>{visible=entries.some(e=>e.isIntersecting);},{threshold:.25}):null;if(node&&observer)observer.observe(node);const timer=window.setInterval(()=>{if(visible)go(active+1);},6500);return()=>{window.clearInterval(timer);observer?.disconnect();};},[active,go,paused,slides.length]);
 return <section ref={section} className="horizontal-runway shell" aria-label="VÉNRO product slideshow" onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)} onFocusCapture={()=>setPaused(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node|null))setPaused(false);}}>
  <div className="horizontal-runway-head"><div><div className="eyebrow">VÉNRO / THE COLLECTION</div><h2 className="serif">The pieces.<br/><i>In focus.</i></h2></div><div className="horizontal-runway-controls"><span>{String(active+1).padStart(2,"0")} <i>/</i> {String(slides.length).padStart(2,"0")}</span><button type="button" aria-label="Previous slide" onClick={()=>go(active-1)}>←</button><button type="button" aria-label="Next slide" onClick={()=>go(active+1)}>→</button></div></div>
  <div className="product-slideshow" ref={track} onScroll={sync} tabIndex={0} aria-label="Swipe horizontally to view products">{slides.map((slide,i)=><article className={"product-slide"+(i===active?" is-active":"")} key={slide.id} aria-label={slide.name}>
   {slide.image?<ProductCutout src={slide.image} alt={slide.name} priority={i===0}/>:<div className={"product-slide-art product-slide-art-"+i}><span>VÉNRO</span></div>}
   <div className="product-slide-content"><span className="eyebrow">{slide.eyebrow}</span><h3>{slide.name}</h3><p>{slide.copy}</p><Link href={slide.href} className="product-slide-link">{products.length?"DISCOVER THIS PIECE":"EXPLORE THE COLLECTION"} <span>↗</span></Link></div>
   <span className="product-slide-index">{String(i+1).padStart(2,"0")} / {String(slides.length).padStart(2,"0")}</span>
  </article>)}</div>
  <div className="product-slideshow-footer"><span>SWIPE / SCROLL TO EXPLORE</span><div className="product-slide-dots" aria-label="Choose a slide">{slides.map((s,i)=><button key={s.id} type="button" aria-label={"Go to slide "+(i+1)} aria-current={i===active?"true":undefined} className={i===active?"active":""} onClick={()=>go(i)}/>)}</div><span>{products.length?"CURATED PRODUCT EDIT":"VÉNRO COLLECTION PREVIEW"}</span></div>
 </section>;
}
