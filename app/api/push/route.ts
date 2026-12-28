import {NextRequest,NextResponse} from "next/server";
import {auth} from "@/lib/auth/server";
import {query} from "@/lib/db";
export const runtime="nodejs";

async function customer(){
 const {data,error}=await auth.getSession();
 const email=data?.user?.email?.trim().toLowerCase();
 return error||!email?null:email;
}

export async function GET(request:NextRequest){
 const email=await customer();
 if(!email)return NextResponse.json({error:"Sign in to manage notifications."},{status:401});
 const endpoint=request.nextUrl.searchParams.get("endpoint")||"";
 const rows=await query<{enabled:boolean;total:number}>(`
  SELECT EXISTS(SELECT 1 FROM customer_push_subscriptions WHERE lower(email)=lower($1) AND endpoint=$2) AS enabled,
         (SELECT count(*)::int FROM customer_push_subscriptions WHERE lower(email)=lower($1)) AS total
 `,[email,endpoint]);
 return NextResponse.json({enabled:rows[0]?.enabled??false,total:rows[0]?.total??0});
}

export async function POST(request:NextRequest){
 const email=await customer();
 if(!email)return NextResponse.json({error:"Sign in to enable notifications."},{status:401});
 const body=await request.json().catch(()=>null);
 const sub=body?.subscription;
 const endpoint=typeof sub?.endpoint==="string"?sub.endpoint:"";
 const p256dh=typeof sub?.keys?.p256dh==="string"?sub.keys.p256dh:"";
 const authKey=typeof sub?.keys?.auth==="string"?sub.keys.auth:"";
 if(!endpoint.startsWith("https://")||!p256dh||!authKey)return NextResponse.json({error:"The browser returned an invalid push subscription."},{status:400});
 try{
  await query(`INSERT INTO customer_profiles(email) VALUES($1)
   ON CONFLICT (lower(email)) DO UPDATE SET updated_at=now()`,[email]);
  const profiles=await query<{id:string}>("SELECT id FROM customer_profiles WHERE lower(email)=lower($1) LIMIT 1",[email]);
  if(!profiles[0])throw new Error("Customer profile could not be created.");
  await query(`INSERT INTO customer_push_subscriptions(customer_id,email,endpoint,p256dh,auth,expiration_time)
   VALUES($1,$2,$3,$4,$5,$6)
   ON CONFLICT(endpoint) DO UPDATE SET customer_id=EXCLUDED.customer_id,email=EXCLUDED.email,
    p256dh=EXCLUDED.p256dh,auth=EXCLUDED.auth,expiration_time=EXCLUDED.expiration_time,updated_at=now()`,
   [profiles[0].id,email,endpoint,p256dh,authKey,typeof sub.expirationTime==="number"?sub.expirationTime:null]);
  return NextResponse.json({ok:true});
 }catch{return NextResponse.json({error:"Unable to save this device's notification settings."},{status:500});}
}

export async function DELETE(request:NextRequest){
 const email=await customer();
 if(!email)return NextResponse.json({error:"Sign in to manage notifications."},{status:401});
 const body=await request.json().catch(()=>({}));
 const endpoint=typeof body.endpoint==="string"?body.endpoint:"";
 if(!endpoint)return NextResponse.json({error:"This device could not be identified."},{status:400});
 await query("DELETE FROM customer_push_subscriptions WHERE lower(email)=lower($1) AND endpoint=$2",[email,endpoint]);
 return NextResponse.json({ok:true});
}
