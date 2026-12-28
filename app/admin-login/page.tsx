"use client";
import {useState} from "react";
import Link from "next/link";

export default function AdminLogin(){
 const [email,setEmail]=useState("");
 const [password,setPassword]=useState("");
 const [showPassword,setShowPassword]=useState(false);
 const [error,setError]=useState("");
 const [busy,setBusy]=useState(false);
 async function submit(e:React.FormEvent){
  e.preventDefault();setBusy(true);setError("");
  try{
   const r=await fetch("/api/admin/session",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({email,password})});
   const data=await r.json();
   if(!r.ok)throw new Error(data.error||"Unable to sign in");
   window.location.assign("/admin");
  }catch(err){setError(err instanceof Error?err.message:"Sign in failed");}
  finally{setBusy(false);}
 }
 return <main className="admin-login">
  <section className="admin-login-aside" aria-label="VÉNRO brand">
   <Link href="/" className="admin-login-wordmark">VÉNRO</Link>
   <div className="admin-login-art">
    <span className="admin-login-art-kicker">THE WORK BEHIND THE LOOK</span>
    <p>Every detail.<br/><i>In its place.</i></p>
    <div className="admin-login-art-orbit" aria-hidden="true"><span>V</span></div>
    <span className="admin-login-art-foot">VÉNRO / PRIVATE OPERATIONS</span>
   </div>
   <p className="admin-login-aside-note">A considered space to manage the store, its people and every moving part.</p>
  </section>
  <section className="admin-login-main">
   <div className="admin-login-panel">
    <div className="admin-login-mobile-brand"><Link href="/">VÉNRO</Link><span>PRIVATE ACCESS</span></div>
    <p className="admin-login-eyebrow">ADMINISTRATOR ACCESS</p>
    <h1>Sign in.</h1>
    <p className="admin-login-intro">Access your VÉNRO control room.</p>
    <form onSubmit={submit} className="admin-login-form">
     <label htmlFor="admin-email">Email address</label>
     <input id="admin-email" type="email" autoComplete="username" inputMode="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@venro.com"/>
     <div className="admin-login-password-label"><label htmlFor="admin-password">Password</label></div>
     <div className="admin-login-password-wrap"><input id="admin-password" type={showPassword?"text":"password"} autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password"/><button type="button" onClick={()=>setShowPassword(v=>!v)} aria-label={showPassword?"Hide password":"Show password"} aria-pressed={showPassword}>{showPassword?"HIDE":"SHOW"}</button></div>
     {error&&<p className="admin-login-error" role="alert">{error}</p>}
     <button className="admin-login-submit" type="submit" disabled={busy}>{busy?<><span className="admin-login-spinner" aria-hidden="true"/> VERIFYING ACCESS</>:"ENTER CONTROL ROOM"}<span aria-hidden="true">↗</span></button>
    </form>
    <div className="admin-login-security"><span aria-hidden="true">●</span><p>Secure administrator session. Your credentials remain private.</p></div>
    <Link href="/" className="admin-login-back">← Back to VÉNRO storefront</Link>
   </div>
   <footer className="admin-login-footer">VÉNRO © 2026 <span>AUTHORISED ACCESS ONLY</span></footer>
  </section>
 </main>;
}
