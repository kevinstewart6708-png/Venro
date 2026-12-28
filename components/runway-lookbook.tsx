"use client";

import {useMemo,useState} from "react";
import Link from "next/link";
import ProductImage from "@/components/product-image";
import "./runway-lookbook.css";

type Variant={id:string;size:string|null;color:string|null;stock_quantity:number;price_minor:string;currency:string};
type Piece={id:string;name:string;slug:string;category:string|null;image_url:string;variants:Variant[]};
const modelAssets=[
 "https://reel-ref-try-the-look.vercel.app/assets/model-1-640.webp",
 "https://reel-ref-try-the-look.vercel.app/assets/model-5-640.webp",
 "https://reel-ref-try-the-look.vercel.app/assets/model-4-640.webp",
 "https://reel-ref-try-the-look.vercel.app/assets/model-6-640.webp",
 "https://reel-ref-try-the-look.vercel.app/assets/model-3-640.webp",
 "https://reel-ref-try-the-look.vercel.app/assets/model-2-640.webp"
];
const names=["The City Edit","Gallery Opening","Grounded Form","Studio Day","Burgundy Layers","Everyday Uniform"];
const money=(minor:string,currency:string)=>new Intl.NumberFormat("en-NG",{style:"currency",currency:currency||"NGN",maximumFractionDigits:0}).format(Number(minor)/100);

export default function RunwayLookbook({products}:{products:Piece[]}){
 const looks=useMemo(()=>Array.from({length:Math.min(6,Math.ceil(products.length/3))},(_,i)=>({name:names[i],image:modelAssets[i],pieces:products.slice(i*3,i*3+3)})).filter(x=>x.pieces.length),[products]);
 const [active,setActive]=useState(0),[hot,setHot]=useState(0),[busy,setBusy]=useState(false),[status,setStatus]=useState("");
 const [sizes,setSizes]=useState<Record<string,string>>(()=>Object.fromEntries(products.map(p=>[p.id,p.variants[0]?.id??""])));
 const [touch,setTouch]=useState<number|null>(null);
 if(!looks.length)return null;
 const look=looks[active]??looks[0];
 const selected=look.pieces.map(p=>({piece:p,variant:p.variants.find(v=>v.id===sizes[p.id])??p.variants[0]})).filter(x=>x.variant);
 const total=selected.reduce((n,x)=>n+Number(x.variant.price_minor),0);
 const currencies=Array.from(new Set(selected.map(x=>x.variant.currency||"NGN")));
 const totalLabel=currencies.length===1?money(String(total),currencies[0]):"Shown per item";
 const go=(d:number)=>{setActive(i=>(i+d+looks.length)%looks.length);setHot(0);setStatus("");};
 const add=async(piece:Piece)=>{
  const variant=piece.variants.find(v=>v.id===sizes[piece.id])??piece.variants[0];if(!variant)return;
  setBusy(true);setStatus("");
  try{const r=await fetch("/api/cart",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({variantId:variant.id,quantity:1})});const d=await r.json();if(!r.ok)throw new Error(d.error||"This piece could not be added.");setStatus(piece.name+" added to your bag.");window.dispatchEvent(new Event("venro:cart-updated"));}
  catch(e){setStatus(e instanceof Error?e.message:"This piece could not be added.");}finally{setBusy(false);}
 };
 const addAll=async()=>{
  setBusy(true);setStatus("");let count=0;
  try{for(const item of selected){const r=await fetch("/api/cart",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({variantId:item.variant.id,quantity:1})});const d=await r.json();if(!r.ok)throw new Error(d.error||"A piece could not be added.");count++;}setStatus("All "+count+" pieces added to your bag.");window.dispatchEvent(new Event("venro:cart-updated"));}
  catch(e){setStatus((count?count+" pieces added. ":"")+(e instanceof Error?e.message:"The rest could not be added."));if(count)window.dispatchEvent(new Event("venro:cart-updated"));}finally{setBusy(false);}
 };
 const position=(i:number)=>{let d=(i-active+looks.length)%looks.length;if(d>looks.length/2)d-=looks.length;return d===0?"active":d===-1?"left":d===1?"right":d===-2?"far-left":d===2?"far-right":"hidden";};
 return <section className="runway-lookbook" aria-labelledby="runway-title">
  <header className="runway-heading"><div><span className="runway-kicker">VÉNRO / Styled in motion</span><h2 id="runway-title">Try the look.</h2><p>{looks.length} edits. Pieces worth a closer look.</p></div><div className="runway-count"><strong>{String(active+1).padStart(2,"0")}</strong><span>/ {String(looks.length).padStart(2,"0")}</span></div></header>
  <div className="runway-grid">
   <div className="runway-left">
    <div className="runway-stage" tabIndex={0} role="region" aria-label="Runway looks. Use arrow keys to change the look." onKeyDown={e=>{if(e.key==="ArrowLeft"){e.preventDefault();go(-1)}if(e.key==="ArrowRight"){e.preventDefault();go(1)}}} onTouchStart={e=>setTouch(e.changedTouches[0].clientX)} onTouchEnd={e=>{if(touch!==null){const dx=e.changedTouches[0].clientX-touch;if(Math.abs(dx)>42)go(dx<0?1:-1);setTouch(null)}}}>
     <div className="runway-floor" aria-hidden="true"/>
     <div className="runway-ring">{looks.map((item,i)=><button type="button" key={i} className={"runway-model runway-model-"+position(i)} aria-label={"View look "+(i+1)+": "+item.name} aria-pressed={active===i} onClick={()=>{setActive(i);setHot(0);setStatus("");}}><img src={item.image} alt={active===i?item.name+" editorial look":""} width="640" height="1138" loading={Math.abs(i-active)<=1?"eager":"lazy"} decoding="async" onError={e=>{const img=e.currentTarget,fallback=item.pieces[0]?.image_url;if(fallback&&img.src!==fallback)img.src=fallback;}}/></button>)}</div>
     <div className="runway-pins">{look.pieces.map((p,i)=><button type="button" key={p.id} className={"runway-pin"+(hot===i?" hot":"")} style={{top:(17+i*29)+"%"}} onClick={()=>setHot(i)} aria-label={"Piece "+(i+1)+": "+p.name} aria-pressed={hot===i}>{i+1}</button>)}</div>
     <div className="runway-stage-label"><span>VÉNRO / LOOK {String(active+1).padStart(2,"0")}</span><span>SELECT A LOOK</span></div>
    </div>
    <div className="runway-controls"><button type="button" onClick={()=>go(-1)} aria-label="Previous look">←</button><div className="runway-progress">{looks.map((_,i)=><button type="button" key={i} aria-label={"Go to look "+(i+1)} aria-current={active===i?"step":undefined} onClick={()=>{setActive(i);setHot(0);setStatus("");}}><span className={active===i?"current":""}/></button>)}</div><button type="button" onClick={()=>go(1)} aria-label="Next look">→</button></div>
    <div className="runway-caption"><span>{look.name}</span><span>{look.pieces.length} PIECES</span></div>
   </div>
   <aside className="runway-panel" aria-label={"Pieces in "+look.name}>
    <div className="runway-panel-heading"><div><span className="runway-kicker">The edit / {String(active+1).padStart(2,"0")}</span><h3>In this look</h3></div><span>{look.pieces.length} pieces</span></div>
    <div className="runway-items">{look.pieces.map((piece,i)=>{const variant=piece.variants.find(v=>v.id===sizes[piece.id])??piece.variants[0];return <article className={"runway-item"+(hot===i?" selected":"")} key={piece.id}>
     <button type="button" className="runway-thumb" onClick={()=>setHot(i)} aria-label={"Highlight "+piece.name}><ProductImage src={piece.image_url} alt={piece.name} fill deliveryWidth={360} sizes="84px" style={{objectFit:"contain"}}/><span>{String(i+1).padStart(2,"0")}</span></button>
     <div className="runway-info"><small>{piece.category??"VÉNRO"}</small><Link href={"/product/"+piece.slug}>{piece.name}</Link><strong>{variant?money(variant.price_minor,variant.currency):"Unavailable"}</strong><label><span>Size / colour</span><select aria-label={"Choose size or colour for "+piece.name} value={variant?.id??""} onChange={e=>setSizes(old=>({...old,[piece.id]:e.target.value}))}>{piece.variants.map(v=><option key={v.id} value={v.id}>{[v.size,v.color].filter(Boolean).join(" / ")||"One size"} · {v.stock_quantity} available</option>)}</select></label></div>
     <button type="button" className="runway-add" onClick={()=>add(piece)} disabled={busy||!variant} aria-label={"Add "+piece.name+" to bag"}>+</button>
    </article>})}</div>
    <div className="runway-bundle"><div className="runway-total"><span>Selected pieces</span><strong>{totalLabel}</strong></div><p>Choose your sizes, then add the pieces you want.</p><button type="button" onClick={addAll} disabled={busy||!selected.length}>{busy?"Adding…":"Add all pieces to bag"} <span>↗</span></button><div className="runway-status" role="status" aria-live="polite">{status}</div></div>
   </aside>
  </div>
 </section>;
}
