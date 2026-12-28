import {NextResponse} from "next/server";
import {auth} from "@/lib/auth/server";
import {query} from "@/lib/db";
export const runtime="nodejs";
export async function GET(){
  const {data,error}=await auth.getSession();
  if(error||!data?.user?.email)return NextResponse.json({error:"Sign in to view your VÉNRO membership."},{status:401});
  const rows=await query<{points_balance:number;lifetime_points:number;tier:string;created_at:string}>(`SELECT a.points_balance,a.lifetime_points,a.tier,a.created_at FROM customer_loyalty_accounts a JOIN customer_profiles c ON c.id=a.customer_id WHERE lower(c.email)=lower($1) LIMIT 1`,[data.user.email]);
  return NextResponse.json({membership:rows[0]??{points_balance:0,lifetime_points:0,tier:"FOUNDATION",created_at:null}});
}
