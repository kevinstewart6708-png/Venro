"use client";
import {useState} from "react";
type Variant={id:string;size:string|null;color:string|null;stock_quantity:number;price_minor:string;currency:string};
export default function ProductPurchase({variants,sizeGuide,pricePending=false}:{variants:Variant[];sizeGuide?:string|null;pricePending?:boolean}){
 const [selected,setSelected]=useState(variants.find(v=>v.stock_quantity>0)?.id??variants[0]?.id??"");
 const [quantity,setQuantity]=useState(1);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState("");
 const [guideOpen,setGuideOpen]=useState(false);
 const current=variants.find(v=>v.id===selected);
 const price=current?new Intl.NumberFormat("en-NG",{style:"currency",currency:current.currency??"NGN",maximumFractionDigits:0}).format(Number(current.price_minor)/100):"";
 const unavailable=!current||current.stock_quantity<1||quantity>current.stock_quantity;
 async function add(){
  if(!current||unavailable)return;
  setBusy(true);setMessage("");
  try{const r=await fetch("/api/cart",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({variantId:current.id,quantity})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Unable to add item");setMessage("Added to your bag.");window.dispatchEvent(new Event("venro:cart-updated"));}
  catch(e){setMessage(e instanceof Error?e.message:"Unable to add item");}
  finally{setBusy(false);}
 }
 return <div className="purchase-options">
  <div className="variant-price">{price||"PRICE ON REQUEST"}{pricePending&&<small className="provisional-price-note">PROVISIONAL PRICE / EDITABLE IN ADMIN</small>}</div>
  <div className="variant-picker-label"><span className="eyebrow">SELECT SIZE / COLOUR</span><span className="muted">{current?([current.size,current.color].filter(Boolean).join(" / ")||"STANDARD"):"NO APPROVED OPTIONS"}</span></div>
  <div className="variant-picker">{variants.map(v=>{const isAvailable=v.stock_quantity>0;return <button type="button" key={v.id} className={"variant-chip"+(selected===v.id?" selected":"")+(isAvailable?"":" sold-out")} onClick={()=>{setSelected(v.id);setQuantity(1);setMessage("");}} disabled={!isAvailable} aria-pressed={selected===v.id} title={isAvailable?"Select "+[v.size,v.color].filter(Boolean).join(" / "):"Out of stock"}><strong>{v.size||"ONE SIZE"}</strong>{v.color&&<small>{v.color}</small>}{!isAvailable&&<em>SOLD OUT</em>}</button>;})}</div>
  {sizeGuide&&<button type="button" className="size-guide-trigger" onClick={()=>setGuideOpen(true)}>VIEW SIZE & FIT GUIDE ↗</button>}
  <div className="quantity-row"><span className="eyebrow">QUANTITY</span><div><button type="button" onClick={()=>setQuantity(q=>Math.max(1,q-1))} aria-label="Decrease quantity" disabled={quantity<=1}>−</button><span>{quantity}</span><button type="button" onClick={()=>setQuantity(q=>Math.min(current?.stock_quantity??1,10,q+1))} aria-label="Increase quantity" disabled={!current||quantity>=Math.min(current.stock_quantity,10)}>+</button></div></div>
  <button type="button" className="cta" onClick={add} disabled={busy||unavailable}>{unavailable?"CURRENTLY UNAVAILABLE":busy?"ADDING…":"ADD TO BAG ↗"}</button>
  {message&&<p role="status" className="muted" style={{fontSize:12}}>{message}</p>}
  <p className="muted" style={{fontSize:11}}>Stock is checked again when your bag is updated.</p>
  <div className="purchase-sticky"><div><small>YOUR SELECTION</small><strong>{price||"PRICE ON REQUEST"}{pricePending&&<small className="provisional-price-note">PROVISIONAL PRICE / EDITABLE IN ADMIN</small>}</strong></div><button type="button" onClick={add} disabled={busy||unavailable}>{unavailable?"UNAVAILABLE":busy?"ADDING…":"ADD TO BAG ↗"}</button></div>
  {guideOpen&&<div className="size-guide-modal" role="dialog" aria-modal="true" aria-labelledby="size-guide-title" onClick={()=>setGuideOpen(false)}><section onClick={e=>e.stopPropagation()}><button type="button" className="size-guide-close" onClick={()=>setGuideOpen(false)} aria-label="Close size guide">CLOSE ×</button><div className="eyebrow">VÉNRO / FIT NOTES</div><h2 className="serif" id="size-guide-title">The right <i>fit.</i></h2><p>{sizeGuide}</p><small>Use the product-specific guidance above. If measurements are not supplied, contact VÉNRO before ordering rather than guessing your size.</small></section></div>}
 </div>;
}
