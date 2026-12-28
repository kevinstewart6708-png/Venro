"use client";

import Link from "next/link";
import {useCallback,useEffect,useMemo,useState} from "react";

type Item={id:string;name:string;slug:string;sku:string;quantity:number;price_minor:string;currency:string;image_url:string|null;stock_quantity:number};

function money(minor:number,currency="NGN"){
  try{return new Intl.NumberFormat("en-NG",{style:"currency",currency,maximumFractionDigits:0}).format(minor/100);}
  catch{return "₦"+Math.round(minor/100).toLocaleString("en-NG");}
}

export default function CartPageClient(){
  const [items,setItems]=useState<Item[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const [busyId,setBusyId]=useState("");

  const load=useCallback(async()=>{
    setError("");
    try{
      const response=await fetch("/api/cart",{cache:"no-store",headers:{accept:"application/json"}});
      const data=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(data.error||"Unable to load your bag. Please try again.");
      setItems(Array.isArray(data.items)?data.items:[]);
    }catch(reason){
      setError(reason instanceof Error?reason.message:"Unable to load your bag.");
    }finally{setLoading(false);}
  },[]);

  useEffect(()=>{void load();},[load]);

  async function updateQuantity(variantId:string,quantity:number){
    setBusyId(variantId);setError("");
    try{
      const response=await fetch("/api/cart",{method:"PATCH",headers:{"content-type":"application/json",accept:"application/json"},body:JSON.stringify({variantId,quantity})});
      const data=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(data.error||"Unable to update quantity.");
      await load();
      window.dispatchEvent(new Event("venro:cart-updated"));
    }catch(reason){setError(reason instanceof Error?reason.message:"Unable to update your bag.");}
    finally{setBusyId("");}
  }

  async function remove(variantId:string){
    setBusyId(variantId);setError("");
    try{
      const response=await fetch("/api/cart",{method:"DELETE",headers:{"content-type":"application/json",accept:"application/json"},body:JSON.stringify({variantId})});
      const data=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(data.error||"Unable to remove this item.");
      setItems(current=>current.filter(item=>item.id!==variantId));
      window.dispatchEvent(new Event("venro:cart-updated"));
    }catch(reason){setError(reason instanceof Error?reason.message:"Unable to remove this item.");}
    finally{setBusyId("");}
  }

  const total=useMemo(()=>items.reduce((sum,item)=>sum+Number(item.price_minor||0)*item.quantity,0),[items]);

  return <section className="shell section cart-page">
    <div className="eyebrow">YOUR SELECTION / 001</div>
    <h1 className="serif" style={{fontSize:"clamp(54px,8vw,96px)",fontWeight:400}}>Your bag.</h1>
    {error&&<div role="alert" className="cart-error"><p>{error}</p><button type="button" onClick={()=>void load()}>TRY AGAIN ↗</button></div>}
    {loading?<div className="cart-loading" aria-live="polite">LOADING YOUR SELECTION…</div>:items.length===0?<div className="empty-catalogue">
      <div className="eyebrow">NOTHING HERE. YET.</div>
      <h2 className="serif">Make your<br/><i>first move.</i></h2>
      <Link className="cta" href="/shop">EXPLORE THE COLLECTION ↗</Link>
    </div>:<>
      <div className="cart-items">{items.map(item=><article className="cart-item" key={item.id}>
        <div className="cart-item-image">
          {item.image_url&&<img src={item.image_url} alt={item.name} loading="lazy" onError={event=>{event.currentTarget.style.display="none";}}/>}
          <span aria-hidden="true">{item.name.slice(0,1)}</span>
        </div>
        <div className="cart-item-info">
          <div className="eyebrow">{item.sku}</div>
          <h2>{item.name}</h2>
          <div className="cart-quantity">
            <span className="muted">QTY</span>
            <button type="button" aria-label={"Decrease "+item.name+" quantity"} disabled={busyId===item.id||item.quantity<=1} onClick={()=>void updateQuantity(item.id,item.quantity-1)}>−</button>
            <span aria-live="polite">{item.quantity}</span>
            <button type="button" aria-label={"Increase "+item.name+" quantity"} disabled={busyId===item.id||item.quantity>=Math.min(item.stock_quantity,10)} onClick={()=>void updateQuantity(item.id,item.quantity+1)}>+</button>
            {busyId===item.id&&<span className="muted cart-updating">UPDATING</span>}
          </div>
          <button type="button" className="cart-remove" disabled={busyId===item.id} onClick={()=>void remove(item.id)}>Remove</button>
        </div>
        <strong className="cart-item-price">{money(Number(item.price_minor||0)*item.quantity,item.currency||"NGN")}</strong>
      </article>)}</div>
      <div className="cart-summary">
        <div><span>Subtotal</span><strong>{money(total)}</strong></div>
        <p>Shipping and payment are calculated at checkout.</p>
        <Link className="cta" href="/checkout">CONTINUE TO CHECKOUT ↗</Link>
        <Link className="cart-continue" href="/shop">CONTINUE SHOPPING</Link>
      </div>
    </>}
  </section>;
}
