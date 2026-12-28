import Link from "next/link";
import {query} from "@/lib/db";
import AdminShipping from "@/components/admin-shipping";
export const dynamic="force-dynamic";
type Zone={id:string;name:string;country_code:string;states:string[];fee_minor:string;free_over_minor:string|null;is_active:boolean};
export default async function Shipping(){let rows:Zone[]=[];let failed=false;try{rows=await query<Zone>("SELECT id,name,country_code,states,fee_minor::text,free_over_minor::text,is_active FROM store_shipping_zones ORDER BY name");}catch{failed=true;}return <main className="shell section"><Link href="/admin" className="eyebrow">← CONTROL ROOM</Link><h1 className="serif" style={{fontSize:72,fontWeight:400}}>Shipping.</h1><p className="muted">Configured delivery zones and rates. No shipping fee is charged until a zone is configured and selected at checkout.</p>{failed?<div className="empty-catalogue" role="alert">Shipping zones could not be loaded. Check the database connection and try again.</div>:<AdminShipping zones={rows}/>}</main>}
