"use client";
import Image from "next/image";
import Link from "next/link";
import {useEffect,useRef,useState} from "react";
import AccountSignOut from "@/components/sign-out-button";
import MembershipCard from "@/components/membership-card";
type Order={id:string;order_number:string;status:string;currency:string;total_minor:string;created_at:string;payment_status:string};
export default function AccountDashboard({name,email,phone:initialPhone,avatarUrl:initialAvatar,orders}:{name:string;email:string;phone:string;avatarUrl:string|null;orders:Order[]}){
 const [theme,setTheme]=useState<"dark"|"light">("dark");
 const [avatar,setAvatar]=useState(initialAvatar);
 const [phone,setPhone]=useState(initialPhone);
 const [displayName,setDisplayName]=useState(name);
 const [editing,setEditing]=useState(false);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState("");
 const fileRef=useRef<HTMLInputElement>(null);
 useEffect(()=>{const saved=localStorage.getItem("venro-theme");const next=saved==="light"?"light":"dark";setTheme(next);document.documentElement.dataset.theme=next;},[]);
 function changeTheme(next:"dark"|"light"){setTheme(next);document.documentElement.dataset.theme=next;localStorage.setItem("venro-theme",next);}
 async function upload(file?:File){if(!file)return;if(file.size>5*1024*1024){setMessage("Choose an image under 5 MB.");return;}setBusy(true);setMessage("Uploading your portrait…");try{const body=new FormData();body.append("file",file);const r=await fetch("/api/account/avatar",{method:"POST",body});const d=await r.json();if(!r.ok)throw new Error(d.error||"Upload failed");setAvatar(d.avatarUrl);setMessage("Profile photo updated.");}catch(e){setMessage(e instanceof Error?e.message:"Unable to upload image.");}finally{setBusy(false);if(fileRef.current)fileRef.current.value="";}}
 async function saveProfile(e:React.FormEvent){e.preventDefault();setBusy(true);setMessage("");try{const r=await fetch("/api/account/profile",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({name:displayName,phone})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Unable to save profile");setDisplayName(d.name);setPhone(d.phone??"");setEditing(false);setMessage("Your details have been saved.");}catch(e){setMessage(e instanceof Error?e.message:"Unable to save profile.");}finally{setBusy(false);}}
 const initials=displayName.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase()||"V";
 const currency=(amount:string,code:string)=>new Intl.NumberFormat("en-NG",{style:"currency",currency:code,maximumFractionDigits:0}).format(Number(amount)/100);
 return <div className="member-dashboard">
  <section className="member-topline"><div><span className="eyebrow">YOUR VÉNRO / ACCOUNT</span><h1 className="member-heading">Your space<span>.</span></h1><p>Everything you need, in one place.</p></div><div className="appearance-switch" role="group" aria-label="Appearance"><span>APPEARANCE</span><button type="button" className={theme==="dark"?"active":""} onClick={()=>changeTheme("dark")} aria-pressed={theme==="dark"}>DARK</button><button type="button" className={theme==="light"?"active":""} onClick={()=>changeTheme("light")} aria-pressed={theme==="light"}>LIGHT</button></div></section>
  <div className="member-grid">
   <section className="member-profile panel">
    <div className="member-profile-top"><span className="eyebrow">MEMBER PROFILE / 01</span><span className="member-status"><i/> ACTIVE MEMBER</span></div>
    <div className="member-identity">
     <button className="member-avatar" type="button" onClick={()=>fileRef.current?.click()} aria-label="Change profile picture">{avatar?<Image src={avatar} alt="Your profile picture" fill sizes="112px" unoptimized/>:<span>{initials}</span>}<i>EDIT</i></button>
     <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" hidden onChange={e=>void upload(e.target.files?.[0])}/>
     <div className="member-identity-copy"><h2>{displayName||"VÉNRO member"}</h2><p>{email}</p><button type="button" onClick={()=>setEditing(v=>!v)}>{editing?"CLOSE EDIT":"EDIT PROFILE ↗"}</button></div>
    </div>
    {editing&&<form className="member-edit-form" onSubmit={saveProfile}><label>FULL NAME<input value={displayName} onChange={e=>setDisplayName(e.target.value)} required minLength={2}/></label><label>PHONE NUMBER<input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="+234…"/></label><button className="member-action" disabled={busy}>{busy?"SAVING…":"SAVE DETAILS ↗"}</button></form>}
    {message&&<p className="member-feedback" role="status">{message}</p>}
    <div className="member-profile-foot"><span>ACCOUNT EMAIL</span><strong>{email}</strong></div>
    <div className="member-profile-actions"><Link href="/saved">SAVED PIECES ↗</Link><Link href="/cart">YOUR BAG ↗</Link><AccountSignOut/></div>
   </section>
   <section className="member-order-summary panel"><span className="eyebrow">YOUR LATEST ORDER / 02</span>{orders.length?<><div className="member-order-number">{orders[0].order_number}</div><h2>{orders[0].status.replaceAll("_"," ")}</h2><p>Placed {new Date(orders[0].created_at).toLocaleDateString("en-NG",{day:"2-digit",month:"long",year:"numeric"})} · {currency(orders[0].total_minor,orders[0].currency)}</p><Link href={"/account/orders/"+orders[0].id}>VIEW ORDER DETAILS ↗</Link><span className="member-order-total-count">{orders.length} {orders.length===1?"ORDER":"ORDERS"} IN YOUR HISTORY</span></>:<><div className="member-order-number">—</div><h2>Your first chapter.</h2><p>Your first VÉNRO order will appear here, with its status and details.</p><Link href="/shop">EXPLORE THE COLLECTION ↗</Link></>}</section>
  </div>
  <section className="account-membership-wrap"><MembershipCard/></section>
  <section className="member-orders panel" id="order-history"><div className="member-section-head"><div><span className="eyebrow">THE JOURNEY SO FAR / 03</span><h2>Order history<span>.</span></h2></div><Link href="/shop">CONTINUE SHOPPING ↗</Link></div>
   {!orders.length?<div className="member-empty"><span>01 — YOUR FIRST CHAPTER</span><p>No orders yet. The next move is yours.</p><Link href="/shop" className="member-action">EXPLORE THE COLLECTION ↗</Link></div>:<div className="member-order-list">{orders.map(o=><Link href={"/account/orders/"+o.id} key={o.id} className="member-order-row"><div><span>{o.order_number}</span><small>{new Date(o.created_at).toLocaleDateString("en-NG",{day:"2-digit",month:"short",year:"numeric"})}</small></div><div><span className={"member-payment-state "+(o.payment_status==="paid"?"is-paid":"")}>{o.payment_status.replaceAll("_"," ").toUpperCase()}</span><small>{o.status.toUpperCase()}</small></div><strong>{currency(o.total_minor,o.currency)}</strong><b>↗</b></Link>)}</div>}
  </section>
  <div className="member-bottom-links"><Link href="/shop"><span>01</span> THE COLLECTION <b>↗</b></Link><Link href="/account#order-history"><span>02</span> ORDER HISTORY <b>↗</b></Link><Link href="/saved"><span>03</span> SAVED PIECES <b>↗</b></Link></div>
 </div>;
}
