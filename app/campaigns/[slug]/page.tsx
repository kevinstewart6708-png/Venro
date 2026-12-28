import Link from "next/link";
import {notFound} from "next/navigation";
import {query} from "@/lib/db";
export const dynamic="force-dynamic";
type Campaign={title:string;slug:string;eyebrow:string|null;body:string|null;created_at:string};
export default async function CampaignPage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;
 const rows=await query<Campaign>(`SELECT title,slug,eyebrow,body,created_at FROM store_campaigns WHERE slug=$1 AND status='published' AND (starts_at IS NULL OR starts_at<=now()) AND (ends_at IS NULL OR ends_at>now()) LIMIT 1`,[slug]);
 if(!rows.length)notFound();const campaign=rows[0];
 return <main className="shell campaign-detail"><header className="nav"><Link href="/" className="wordmark">VÉNRO</Link><Link href="/shop">THE COLLECTION ↗</Link></header><article><div className="eyebrow">{campaign.eyebrow??"VÉNRO / THE JOURNAL"}</div><h1 className="serif">{campaign.title}</h1><p className="campaign-date">{new Date(campaign.created_at).toLocaleDateString("en-NG",{dateStyle:"long"})} · VÉNRO EDITORIAL</p>{campaign.body&&<div className="campaign-body">{campaign.body}</div>}<Link className="cta" href="/shop">EXPLORE THE COLLECTION ↗</Link></article></main>;
}
