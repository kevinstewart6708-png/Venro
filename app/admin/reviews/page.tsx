import Link from "next/link";
import {query} from "@/lib/db";
import AdminReviewQueue from "@/components/admin-review-queue";
export const dynamic="force-dynamic";
type Review={id:string;rating:number;title:string|null;body:string;status:string;created_at:string;product:string;email:string|null};
export default async function Reviews(){let rows:Review[]=[];let failed=false;try{rows=await query<Review>(`SELECT r.id,r.rating,r.title,r.body,r.status,r.created_at,p.name product,c.email FROM store_reviews r JOIN products p ON p.id=r.product_id LEFT JOIN customer_profiles c ON c.id=r.customer_id ORDER BY CASE r.status WHEN 'pending' THEN 0 ELSE 1 END,r.created_at DESC LIMIT 200`);}catch{failed=true;}return <main className="shell section"><Link href="/admin" className="eyebrow">← CONTROL ROOM</Link><h1 className="serif" style={{fontSize:72,fontWeight:400}}>Reviews.</h1><p className="muted">Moderate customer feedback before it appears publicly. Only approved reviews can be displayed.</p>{failed?<div className="empty-catalogue" role="alert">The review queue could not be loaded. Refresh after the database connection is restored.</div>:<AdminReviewQueue reviews={rows}/>}</main>}
