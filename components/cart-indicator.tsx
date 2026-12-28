"use client";
import Link from "next/link";
import {useEffect,useState} from "react";
export default function CartIndicator(){
 const [count,setCount]=useState(0);
 useEffect(()=>{
  let active=true;
  const load=async()=>{try{const r=await fetch("/api/cart",{cache:"no-store"});const d=await r.json();if(active&&r.ok)setCount(Array.isArray(d.items)?d.items.reduce((sum:number,item:{quantity?:number})=>sum+Number(item.quantity??0),0):0);}catch{if(active)setCount(0);}};
  void load();
  window.addEventListener("venro:cart-updated",load);
  window.addEventListener("storage",load);
  return()=>{active=false;window.removeEventListener("venro:cart-updated",load);window.removeEventListener("storage",load);};
 },[]);
 return <Link className="cart-indicator" href="/cart">Bag{count>0&&<span>{count.toString().padStart(2,"0")}</span>} ↗</Link>;
}
