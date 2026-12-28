"use client";
import {useEffect,useState} from "react";
type Membership={points_balance:number;lifetime_points:number;tier:string;created_at:string|null};
export default function MembershipCard(){
 const [data,setData]=useState<Membership|null>(null);
 const [message,setMessage]=useState("Loading your membership…");
 useEffect(()=>{let active=true;fetch("/api/account/membership",{cache:"no-store"}).then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error||"Membership unavailable");if(active){setData(d.membership);setMessage("");}}).catch(e=>{if(active)setMessage(e instanceof Error?e.message:"Membership unavailable");});return()=>{active=false;};},[]);
 if(!data)return <section className="membership-card"><div className="eyebrow">VÉNRO / MEMBERSHIP</div><p className="muted">{message}</p></section>;
 const next=data.tier==="FOUNDATION"?250:data.tier==="MOTION"?1000:null;
 const progress=next?Math.min(100,data.lifetime_points/next*100):100;
 return <section className="membership-card"><div className="membership-top"><div><div className="eyebrow">VÉNRO / MEMBERSHIP</div><h2 className="serif">Move with <i>us.</i></h2></div><span className="membership-tier">{data.tier}</span></div><div className="membership-points"><strong>{data.points_balance.toLocaleString("en-NG")}</strong><span>AVAILABLE POINTS</span></div><div className="membership-progress"><div style={{width:progress+"%"}}/></div><div className="membership-foot"><span>{data.lifetime_points.toLocaleString("en-NG")} LIFETIME POINTS</span><span>{next?Math.max(0,next-data.lifetime_points)+" TO NEXT TIER":"TOP TIER"}</span></div><p className="muted">Earn 1 point for every ₦1,000 spent on successfully paid orders. Points and tier status are calculated from verified payments.</p></section>;
}
