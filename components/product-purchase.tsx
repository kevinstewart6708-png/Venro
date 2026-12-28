"use client";
import {useState} from "react";
import Link from "next/link";
type Variant={id:string;size:string|null;color:string|null;stock_quantity:number;price_minor:string;currency:string};
export default function ProductPurchase({variants,sizeGuide,pricePending=false}:{variants:Variant[];sizeGuide?:string|null;pricePending?:boolean}){
 const [selected,setSelected]=useState(variants.find(v=>v.stock_quantity>0)?.id??variants[0]?.id??"");
 const [quantity,setQuantity]=useState(1);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState("");
 const [guideOpen,setGuideOpen]=useState(false);
 const [restockEmail,setRestockEmail]=useState("");
 const [restockBusy,setRestockBusy]=useState(false);
 const [restockSubscribed,setRestockSubscribed]=useState(false);
 const [restockMessage,setRestockMessage]=useState("");
 const current=variants.find(v=>v.id===selected);
 const price=current?new Intl.NumberFormat("en-NG",{style:"currency",currency:current.currency??"NGN",maximumFractionDigits:0}).format(Number(current.price_minor)/100):"";
 const unavailable=!current||current.stock_quantity<1||quantity>current.stock_quantity;
 const variantLabel=current?([current.size,current.color].filter(Boolean).join(" / ")||"Standard"):"";
 async function add(){
  if(!current||unavailable)return;
  setBusy(true);setMessage("");
  try{const r=await fetch("/api/cart",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({variantId:current.id,quantity})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Unable to add item");setMessage("Added to your bag.");window.dispatchEvent(new Event("venro:cart-updated"));}
  catch(e){setMessage(e instanceof Error?e.message:"Unable to add item");}
  finally{setBusy(false);}
 }
 async function subscribe(e:React.FormEvent<HTMLFormElement>){
  e.preventDefault();if(!current||current.stock_quantity>0)return;
  setRestockBusy(true);setRestockMessage("");
  try{
   const r=await fetch("/api/restock-alerts",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({variantId:current.id,email:restockEmail})});
   const d=await r.json();if(!r.ok)throw new Error(d.error||"Your request could not be saved.");
   setRestockSubscribed(true);
   setRestockMessage(d.emailEnabled?"Your request is saved. We’ll email you when this option is back.":"Your request is saved. Automatic email alerts are not active yet.");
  }catch(e){setRestockMessage(e instanceof Error?e.message:"Your request could not be saved.");}
  finally{setRestockBusy(false);}
 }
 return <div className="purchase-options">
  <div className="variant-price">{price||"Price on request"}{pricePending&&<small className="provisional-price-note">Provisional price</small>}</div>
  <div className="variant-picker-label"><span className="eyebrow">Size / colour</span><span className="muted">{variantLabel||"Choose an option"}</span></div>
  {variants.length>0&&<div className="variant-picker">{variants.map(v=>{
   const isAvailable=v.stock_quantity>0;
   const label=[v.size,v.color].filter(Boolean).join(" / ")||"One size";
   return <button type="button" key={v.id} className={"variant-chip"+(selected===v.id?" selected":"")+(isAvailable?"":" sold-out")} onClick={()=>{setSelected(v.id);setQuantity(1);setMessage("");setRestockMessage("");setRestockSubscribed(false);}} aria-pressed={selected===v.id} aria-label={isAvailable?"Select "+label:"Select "+label+", out of stock"} title={isAvailable?"Select "+label:"Out of stock, select to request a restock alert"}><strong>{v.size||"One size"}</strong>{v.color&&<small>{v.color}</small>}{!isAvailable&&<em>Sold out</em>}</button>;
  })}</div>}
  {sizeGuide&&<button type="button" className="size-guide-trigger" onClick={()=>setGuideOpen(true)}>View size and fit guide</button>}
  {current&&current.stock_quantity<1&&<form className="restock-alert-form" onSubmit={subscribe}>
   <p>Want this option? Leave your email and we’ll save a restock request.</p>
   <label htmlFor="restock-alert-email">Email address</label>
   <input id="restock-alert-email" name="email" type="email" autoComplete="email" inputMode="email" placeholder="you@example.com" value={restockEmail} onChange={e=>setRestockEmail(e.target.value)} required disabled={restockBusy||restockSubscribed}/>
   <button type="submit" className="cta" disabled={restockBusy||restockSubscribed}>{restockBusy?"Saving…":restockSubscribed?"Request saved":"Notify me when available"}</button>
   {restockMessage&&<p className="restock-alert-message" role="status" aria-live="polite">{restockMessage}</p>}
  </form>}
  <div className="quantity-row"><span className="eyebrow">Quantity</span><div><button type="button" onClick={()=>setQuantity(q=>Math.max(1,q-1))} aria-label="Decrease quantity" disabled={quantity<=1}>−</button><span>{quantity}</span><button type="button" onClick={()=>setQuantity(q=>Math.min(current?.stock_quantity??1,10,q+1))} aria-label="Increase quantity" disabled={!current||quantity>=Math.min(current.stock_quantity,10)}>+</button></div></div>
  <button type="button" className="cta" onClick={add} disabled={busy||unavailable}>{unavailable?"Unavailable":busy?"Adding…":"Add to bag"}</button>
  {message&&<p role="status" className="purchase-feedback" style={{fontSize:12}}>{message==="Added to your bag."?<>Added to your bag. <Link href="/cart">View your bag ↗</Link></>:message}</p>}
  <p className="muted" style={{fontSize:11}}>Stock is checked again when your bag is updated.</p>
  <div className="purchase-sticky"><div><small>Your selection</small><strong>{price||"Price on request"}{pricePending&&<small className="provisional-price-note">Provisional price</small>}</strong></div><button type="button" onClick={add} disabled={busy||unavailable}>{unavailable?"Unavailable":busy?"Adding…":"Add to bag"}</button></div>
  {guideOpen&&<div className="size-guide-modal" role="dialog" aria-modal="true" aria-labelledby="size-guide-title" onClick={()=>setGuideOpen(false)}><section onClick={e=>e.stopPropagation()}><button type="button" className="size-guide-close" onClick={()=>setGuideOpen(false)} aria-label="Close size guide">Close ×</button><div className="eyebrow">Fit notes</div><h2 className="serif" id="size-guide-title">The right fit</h2><p>{sizeGuide}</p><small>Use the product-specific guidance above. If measurements are not supplied, contact VÉNRO before ordering rather than guessing your size.</small></section></div>}
 </div>;
}
