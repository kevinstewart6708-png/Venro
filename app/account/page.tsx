import Link from "next/link";
import {Suspense} from "react";
import {auth} from "@/lib/auth/server";
import AccountSignOut from "./sign-out";
export const dynamic="force-dynamic";
async function AccountDetails(){const {data,error}=await auth.getSession();if(error||!data?.user)return <p className="muted">Sign in to view your account.</p>;return <><p className="muted">SIGNED IN AS</p><h2 className="serif" style={{fontSize:38,fontWeight:400}}>{data.user.name}</h2><p className="muted">{data.user.email}</p><div style={{display:"flex",gap:12,flexWrap:"wrap",marginTop:28}}><Link className="cta" href="/shop">SHOP THE COLLECTION ↗</Link><AccountSignOut/></div></>}
export default function Account(){return <main className="shell section"><Link href="/" className="wordmark">VÉNRO</Link><div className="eyebrow" style={{marginTop:70}}>YOUR VÉNRO / ACCOUNT</div><h1 className="serif" style={{fontSize:"clamp(56px,8vw,92px)",fontWeight:400}}>Your space.</h1><Suspense fallback={<p className="muted">Loading account…</p>}><AccountDetails/></Suspense></main>}
