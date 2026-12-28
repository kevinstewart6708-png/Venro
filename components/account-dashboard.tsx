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
 const [pushEnabled,setPushEnabled]=useState(false);
 const [pushBusy,setPushBusy]=useState(false);
 const [pushMessage,setPushMessage]=useState("");
 const fileRef=useRef<HTMLInputElement>(null);
 useEffect(()=>{const saved=localStorage.getItem("venro-theme");const next=saved==="light"?"light":"dark";setTheme(next);document.documentElement.dataset.theme=next;},[]);
 useEffect(()=>{let active=true;(async()=>{try{if(!("serviceWorker" in navigator))return;const registration=await navigator.serviceWorker.ready;const subscription=await registration.pushManager.getSubscription();if(!active)return;if(!subscription){setPushEnabled(false);return;}const response=await fetch("/api/push?endpoint="+encodeURIComponent(subscription.endpoint),{cache:"no-store"});const data=await response.json();if(active&&response.ok)setPushEnabled(Boolean(data.enabled));}catch{if(active)setPushEnabled(false);}})();return()=>{active=false;};},[]);
 function decodePushKey(value:string){const padding="=".repeat((4-value.length%4)%4);const base64=(value+padding).replace(/-/g,"+").replace(/_/g,"/");const raw=window.atob(base64);return Uint8Array.from(raw,c=>c.charCodeAt(0));}
 async function togglePush(){if(pushBusy)return;setPushBusy(true);setPushMessage("");try{if(!("serviceWorker" in navigator)||!("PushManager" in window)||!("Notification" in window))throw new Error("Push notifications are not supported by this browser.");const registration=await navigator.serviceWorker.ready;let subscription=await registration.pushManager.getSubscription();if(pushEnabled){if(!subscription)throw new Error("This device has no active notification subscription.");const response=await fetch("/api/push",{method:"DELETE",headers:{"content-type":"application/json"},body:JSON.stringify({endpoint:subscription.endpoint})});const data=await response.json();if(!response.ok)throw new Error(data.error||"Unable to turn notifications off.");await subscription.unsubscribe();setPushEnabled(false);setPushMessage("Notifications are off on this device.");return;}if(Notification.permission==="denied")throw new Error("Notifications are blocked in your browser settings. Allow them there, then try again.");const permission=Notification.permission==="granted"?"granted":await Notification.requestPermission();if(permission!=="granted")throw new Error("Notification permission was not granted.");const keyResponse=await fetch("/api/push/public-key");const keyData=await keyResponse.json();if(!keyResponse.ok)throw new Error(keyData.error||"Push notifications are not configured.");if(!subscription)subscription=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:decodePushKey(keyData.publicKey)});const response=await fetch("/api/push",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({subscription:subscription.toJSON()})});const data=await response.json();if(!response.ok)throw new Error(data.error||"Unable to enable notifications.");setPushEnabled(true);setPushMessage("This device is ready for VÉNRO updates.");}catch(error){setPushMessage(error instanceof Error?error.message:"Unable to update notification settings.");}finally{setPushBusy(false);}}

 function changeTheme(next:"dark"|"light"){setTheme(next);document.documentElement.dataset.theme=next;localStorage.setItem("venro-theme",next);}
 async function upload(file?:File){if(!file)return;if(file.size>5*1024*1024){setMessage("Choose an image under 5 MB.");return;}setBusy(true);setMessage("Uploading your portrait…");try{const body=new FormData();body.append("file",file);const r=await fetch("/api/account/avatar",{method:"POST",body});const d=await r.json();if(!r.ok)throw new Error(d.error||"Upload failed");setAvatar(d.avatarUrl);setMessage("Profile photo updated.");}catch(e){setMessage(e instanceof Error?e.message:"Unable to upload image.");}finally{setBusy(false);if(fileRef.current)fileRef.current.value="";}}
 async function saveProfile(e:React.FormEvent){e.preventDefault();setBusy(true);setMessage("");try{const r=await fetch("/api/account/profile",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({name:displayName,phone})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Unable to save profile");setDisplayName(d.name);setPhone(d.phone??"");setEditing(false);setMessage("Your details have been saved.");}catch(e){setMessage(e instanceof Error?e.message:"Unable to save profile.");}finally{setBusy(false);}}
 const initials=displayName.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase()||"V";
 const currency=(amount:string,code:string)=>new Intl.NumberFormat("en-NG",{style:"currency",currency:code,maximumFractionDigits:0}).format(Number(amount)/100);
 return <div className="member-dashboard">
  <section className="member-topline"><div><span className="eyebrow">VÉNRO / YOUR ACCOUNT</span><h1 className="member-heading">Your account<span>.</span></h1><p>Welcome back, {displayName.split(" ")[0]||"there"}. Your orders, details and saved pieces — all in one place.</p></div><div className="appearance-switch" role="group" aria-label="Appearance"><span>APPEARANCE</span><button type="button" className={theme==="dark"?"active":""} onClick={()=>changeTheme("dark")} aria-pressed={theme==="dark"}>DARK</button><button type="button" className={theme==="light"?"active":""} onClick={()=>changeTheme("light")} aria-pressed={theme==="light"}>LIGHT</button></div></section>

  <section className="member-notifications panel" aria-label="Push notification settings"><div><span className="eyebrow">STAY IN THE LOOP</span><h2>Push notifications<span>.</span></h2><p>Get order progress and delivery updates on this device.</p>{pushMessage&&<small className="member-notification-feedback" role="status">{pushMessage}</small>}</div><button type="button" className={"notification-toggle"+(pushEnabled?" is-on":"")} role="switch" aria-checked={pushEnabled} aria-label="Push notifications" onClick={togglePush} disabled={pushBusy}><span className="notification-toggle-knob"/><span className="notification-toggle-state">{pushBusy?"…":pushEnabled?"ON":"OFF"}</span></button></section>

  <nav className="member-shortcuts" aria-label="Account shortcuts">
   <Link href="#order-history"><span className="member-shortcut-icon">↗</span><span><strong>My orders</strong><small>History, status and receipts</small></span><b>↗</b></Link>
   <Link href="/saved"><span className="member-shortcut-icon">♡</span><span><strong>Saved pieces</strong><small>Your considered collection</small></span><b>↗</b></Link>
   <Link href="#profile-details"><span className="member-shortcut-icon">◎</span><span><strong>Personal details</strong><small>Profile and contact details</small></span><b>↗</b></Link>
   <Link href="/cart"><span className="member-shortcut-icon">＋</span><span><strong>Your bag</strong><small>Pieces ready for checkout</small></span><b>↗</b></Link>
   <Link href="/contact"><span className="member-shortcut-icon">↗</span><span><strong>Client care</strong><small>Speak with VÉNRO Concierge</small></span><b>↗</b></Link>
  </nav>

  <section className="member-feature-order panel" aria-labelledby="account-latest-order">
   <div className="member-feature-order-top"><span className="eyebrow">LATEST ORDER</span>{orders.length>0&&<span className={"member-order-pill "+(orders[0].payment_status==="paid"?"is-paid":"")}>{orders[0].status.replaceAll("_"," ")}</span>}</div>
   {orders.length>0?<div className="member-feature-order-content"><div><h2 id="account-latest-order">{orders[0].order_number}</h2><p>Placed {new Date(orders[0].created_at).toLocaleDateString("en-NG",{day:"2-digit",month:"long",year:"numeric"})} <span>·</span> {currency(orders[0].total_minor,orders[0].currency)}</p><small>PAYMENT: {orders[0].payment_status.replaceAll("_"," ").toUpperCase()}</small></div><Link className="member-action cta" href={"/account/orders/"+orders[0].id}>VIEW ORDER & TRACKING ↗</Link></div>:<div className="member-feature-order-content"><div><h2 id="account-latest-order">Your first chapter.</h2><p>Your orders and delivery updates will appear here.</p></div><Link className="member-action" href="/shop">EXPLORE THE COLLECTION ↗</Link></div>}
   <div className="member-feature-order-foot"><span>{orders.length} {orders.length===1?"ORDER":"ORDERS"} IN YOUR ACCOUNT</span><Link href="#order-history">VIEW ORDER HISTORY ↗</Link></div>
  </section>

  <section className="member-profile panel" id="profile-details">
   <div className="member-profile-top"><div><span className="eyebrow">PERSONAL DETAILS</span><h2 className="member-panel-title">Personal details<span>.</span></h2></div><span className="member-status"><i/> ACCOUNT ACTIVE</span></div>
   <div className="member-identity">
    <button className="member-avatar" type="button" onClick={()=>fileRef.current?.click()} aria-label="Change profile picture">{avatar?<Image src={avatar} alt="Your profile picture" fill sizes="112px" unoptimized/>:<span>{initials}</span>}<i>EDIT</i></button>
    <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" hidden onChange={e=>void upload(e.target.files?.[0])}/>
    <div className="member-identity-copy"><h3>{displayName||"VÉNRO member"}</h3><p>{email}</p><button type="button" onClick={()=>setEditing(v=>!v)}>{editing?"CLOSE EDIT":"EDIT PROFILE ↗"}</button></div>
   </div>
   {editing&&<form className="member-edit-form" onSubmit={saveProfile}><label>FULL NAME<input value={displayName} onChange={e=>setDisplayName(e.target.value)} required minLength={2}/></label><label>PHONE NUMBER<input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="+234…"/></label><button className="member-action" disabled={busy}>{busy?"SAVING…":"SAVE DETAILS ↗"}</button></form>}
   {message&&<p className="member-feedback" role="status">{message}</p>}
   <div className="member-profile-foot"><span>ACCOUNT EMAIL</span><strong>{email}</strong></div>
  </section>
  <section className="account-membership-wrap"><MembershipCard/></section>

  <section className="member-orders panel" id="order-history"><div className="member-section-head"><div><span className="eyebrow">ORDER HISTORY</span><h2>Order history<span>.</span></h2></div><Link href="/shop">CONTINUE SHOPPING ↗</Link></div>
   {!orders.length?<div className="member-empty"><span>YOUR FIRST CHAPTER</span><p>No orders yet. The next move is yours.</p><Link href="/shop" className="member-action">EXPLORE THE COLLECTION ↗</Link></div>:<div className="member-order-list">{orders.map(o=><Link href={"/account/orders/"+o.id} key={o.id} className="member-order-row"><div><span>{o.order_number}</span><small>{new Date(o.created_at).toLocaleDateString("en-NG",{day:"2-digit",month:"short",year:"numeric"})}</small></div><div><span className={"member-payment-state "+(o.payment_status==="paid"?"is-paid":"")}>{o.payment_status.replaceAll("_"," ").toUpperCase()}</span><small>{o.status.toUpperCase()}</small></div><strong>{currency(o.total_minor,o.currency)}</strong><b>↗</b></Link>)}</div>}
  </section>
 </div>;
}
