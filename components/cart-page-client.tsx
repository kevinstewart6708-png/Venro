"use client";

import Link from "next/link";
import {useCallback,useEffect,useMemo,useState} from "react";

type Item={id:string;name:string;slug:string;sku:string;size:string|null;color:string|null;quantity:number;price_minor:string;currency:string;image_url:string|null;stock_quantity:number};
function money(minor:number,currency="NGN"){
  try{return new Intl.NumberFormat("en-NG",{style:"currency",currency,maximumFractionDigits:0}).format(minor/100);}
  catch{return "₦"+Math.round(minor/100).toLocaleString("en-NG");}
}

export default function CartPageClient(){
  const [items,setItems]=useState<Item[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const [busyId,setBusyId]=useState("");
  const [removed,setRemoved]=useState<Item|null>(null);
  const load=useCallback(async()=>{
    setError("");
    try{
      const response=await fetch("/api/cart",{cache:"no-store",headers:{accept:"application/json"}});
      const data=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(data.error||"Unable to load your bag. Please try again.");
      setItems(Array.isArray(data.items)?data.items:[]);
    }catch(reason){setError(reason instanceof Error?reason.message:"Unable to load your bag.");}
    finally{setLoading(false);}
  },[]);
  useEffect(()=>{void load();},[load]);
  async function updateQuantity(variantId:string,quantity:number){
    setBusyId(variantId);setError("");
    try{
      const response=await fetch("/api/cart",{method:"PATCH",headers:{"content-type":"application/json",accept:"application/json"},body:JSON.stringify({variantId,quantity})});
      const data=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(data.error||"Unable to update quantity.");
      await load();window.dispatchEvent(new Event("venro:cart-updated"));
    }catch(reason){setError(reason instanceof Error?reason.message:"Unable to update your bag.");}
    finally{setBusyId("");}
  }
  async function remove(item:Item){
    setBusyId(item.id);setError("");
    try{
      const response=await fetch("/api/cart",{method:"DELETE",headers:{"content-type":"application/json",accept:"application/json"},body:JSON.stringify({variantId:item.id})});
      const data=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(data.error||"Unable to remove this item.");
      setItems(current=>current.filter(line=>line.id!==item.id));setRemoved(item);
      window.dispatchEvent(new Event("venro:cart-updated"));
    }catch(reason){setError(reason instanceof Error?reason.message:"Unable to remove this item.");}
    finally{setBusyId("");}
  }
  async function undoRemove(){
    if(!removed)return;
    setBusyId(removed.id);setError("");
    try{
      const response=await fetch("/api/cart",{method:"POST",headers:{"content-type":"application/json",accept:"application/json"},body:JSON.stringify({variantId:removed.id,quantity:removed.quantity})});
      const data=await response.json().catch(()=>({}));
      if(!response.ok)throw new Error(data.error||"This piece can no longer be restored.");
      setRemoved(null);await load();window.dispatchEvent(new Event("venro:cart-updated"));
    }catch(reason){setError(reason instanceof Error?reason.message:"Unable to restore this item.");}
    finally{setBusyId("");}
  }
  const total=useMemo(()=>items.reduce((sum,item)=>sum+Number(item.price_minor||0)*item.quantity,0),[items]);
  const pieceCount=items.reduce((sum,item)=>sum+item.quantity,0);
  return <section className="shell section cart-page">
    <div className="cart-page-heading"><div><div className="eyebrow">VÉNRO / YOUR SELECTION</div><h1 className="serif">Your bag.</h1></div><span>{pieceCount} {pieceCount===1?"PIECE":"PIECES"}</span></div>
    {error&&<div role="alert" className="cart-error"><p>{error}</p><button type="button" onClick={()=>void load()}>TRY AGAIN ↗</button></div>}
    {removed&&<div className="cart-undo" role="status"><span>{removed.name} removed from your bag.</span><button type="button" onClick={()=>void undoRemove()} disabled={Boolean(busyId)}>UNDO</button></div>}
    {loading?<div className="cart-loading" aria-live="polite">LOADING YOUR BAG…</div>:items.length===0?<div className="empty-catalogue cart-empty">
      <div className="eyebrow">YOUR BAG IS CURRENTLY EMPTY</div>
      <h2 className="serif">A little room for<br/><i>something remarkable.</i></h2>
      <p>Your considered selection will appear here.</p>
      <Link className="cta" href="/shop">EXPLORE THE COLLECTION ↗</Link>
    </div>:<>
      <div className="cart-layout">
        <div className="cart-main">
          <div className="cart-list-heading"><span>PIECE</span><span>PRICE</span></div>
          <div className="cart-items">{items.map(item=><article className="cart-item" key={item.id}>
            <Link className="cart-item-image" href={"/product/"+item.slug} aria-label={"View "+item.name}>
              {item.image_url?<img src={item.image_url} alt={item.name} loading="lazy" onError={event=>{event.currentTarget.style.display="none";}}/>:<span aria-hidden="true">{item.name.slice(0,1)}</span>}
            </Link>
            <div className="cart-item-info">
              <div className="eyebrow">{item.sku}</div>
              <Link href={"/product/"+item.slug} className="cart-item-name"><h2>{item.name}</h2></Link>
              <div className="cart-item-attributes">{[item.size&&"Size: "+item.size,item.color&&"Colour: "+item.color].filter(Boolean).join(" · ")||"Selected piece"}</div>
              <div className="cart-quantity">
                <span className="muted">QTY</span>
                <div className="cart-quantity-control">
                  <button type="button" aria-label={"Decrease "+item.name+" quantity"} disabled={busyId===item.id||item.quantity<=1} onClick={()=>void updateQuantity(item.id,item.quantity-1)}>−</button>
                  <span aria-live="polite">{item.quantity}</span>
                  <button type="button" aria-label={"Increase "+item.name+" quantity"} disabled={busyId===item.id||item.quantity>=Math.min(item.stock_quantity,10)} onClick={()=>void updateQuantity(item.id,item.quantity+1)}>+</button>
                </div>
                {busyId===item.id&&<span className="muted cart-updating">UPDATING</span>}
              </div>
              <button type="button" className="cart-remove" disabled={busyId===item.id} onClick={()=>void remove(item)}>Remove</button>
            </div>
            <strong className="cart-item-price">{money(Number(item.price_minor||0)*item.quantity,item.currency||"NGN")}</strong>
          </article>)}</div>
          <Link className="cart-continue" href="/shop">← CONTINUE SHOPPING</Link>
        </div>
        <aside className="cart-summary">
          <div className="eyebrow">ORDER SUMMARY</div>
          <div className="cart-summary-line"><span>Subtotal · {pieceCount} {pieceCount===1?"piece":"pieces"}</span><strong>{money(total,items[0]?.currency||"NGN")}</strong></div>
          <p>Delivery and any applicable taxes are calculated using your delivery address at checkout. No unexpected fees are added here.</p>
          <Link className="cta" href="/checkout">CONTINUE TO CHECKOUT <span aria-hidden="true">↗</span></Link>
          <div className="cart-summary-note"><span aria-hidden="true">⌁</span> Secure checkout · Bank transfer</div>
        </aside>
      </div>
    </>}
  </section>;
}
