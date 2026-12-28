import Link from "next/link";
import {query} from "@/lib/db";
import AdminCoupons from "@/components/admin-coupons";
type Coupon={id:string;code:string;discount_type:string;discount_value:number;is_active:boolean;used_count:number;usage_limit:number|null};
export const dynamic="force-dynamic";
export default async function Discounts(){let coupons:Coupon[]=[];let failed=false;try{coupons=await query<Coupon>("SELECT id,code,discount_type,discount_value,is_active,used_count,usage_limit FROM store_coupons ORDER BY created_at DESC");}catch{failed=true;}return <main className="shell section"><Link href="/admin" className="eyebrow">← CONTROL ROOM</Link><h1 className="serif" style={{fontSize:72,fontWeight:400}}>Discounts.</h1>{failed?<div className="empty-catalogue" role="alert">Discount codes could not be loaded. Check the database connection and try again.</div>:<AdminCoupons coupons={coupons}/>}</main>}
