import Link from "next/link";
import {query} from "@/lib/db";
import AdminCampaigns from "@/components/admin-campaigns";
type Campaign={id:string;title:string;slug:string;eyebrow:string|null;body:string|null;status:string};
export const dynamic="force-dynamic";
export default async function Campaigns(){let campaigns:Campaign[]=[];let failed=false;try{campaigns=await query<Campaign>("SELECT id,title,slug,eyebrow,body,status FROM store_campaigns ORDER BY created_at DESC");}catch{failed=true;}return <main className="shell section"><Link href="/admin" className="eyebrow">← CONTROL ROOM</Link><h1 className="serif" style={{fontSize:72,fontWeight:400}}>Campaigns.</h1>{failed?<div className="empty-catalogue" role="alert">Campaigns could not be loaded. Check the database connection and try again.</div>:<AdminCampaigns campaigns={campaigns}/>}</main>}
