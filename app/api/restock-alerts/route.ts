import {randomBytes} from "node:crypto";
import {NextRequest,NextResponse} from "next/server";
import {auth} from "@/lib/auth/server";
import {query} from "@/lib/db";
export const runtime="nodejs";
export async function POST(request:NextRequest){
  const body=await request.json().catch(()=>({}));
  const variantId=typeof body.variantId==="string"?body.variantId:"";
  if(!/^[0-9a-f-]{36}$/i.test(variantId))return NextResponse.json({error:"Choose a valid size or colour."},{status:400});
  let signedInEmail="";let authUserId:string|null=null;
  try{const {data,error}=await auth.getSession();if(!error&&data?.user?.email){signedInEmail=data.user.email.trim().toLowerCase();authUserId=data.user.id??null;}}catch{}
  const suppliedEmail=typeof body.email==="string"?body.email.trim().toLowerCase():"";
  if(signedInEmail&&suppliedEmail&&suppliedEmail!==signedInEmail)return NextResponse.json({error:"Use the email address on your signed-in account."},{status:403});
  const email=signedInEmail||suppliedEmail;
  if(email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return NextResponse.json({error:"Enter a valid email address."},{status:400});
  const variants=await query<{product_name:string;product_slug:string;product_status:string;is_active:boolean;stock_quantity:number}>(
    "SELECT p.name AS product_name,p.slug AS product_slug,p.status AS product_status,v.is_active,v.stock_quantity FROM product_variants v JOIN products p ON p.id=v.product_id WHERE v.id=$1 LIMIT 1",[variantId]
  );
  const variant=variants[0];
  if(!variant||variant.product_status!=="active"||!variant.is_active)return NextResponse.json({error:"This option is no longer available for alerts."},{status:404});
  if(variant.stock_quantity>0)return NextResponse.json({error:"This option is already back in stock. Refresh the page to select it."},{status:409});
  let customerId:string|null=null;
  if(signedInEmail){const profiles=await query<{id:string}>("SELECT id FROM customer_profiles WHERE lower(email)=lower($1) LIMIT 1",[email]);customerId=profiles[0]?.id??null;}
  const token=randomBytes(32).toString("base64url");
  const rows=await query<{id:string;status:string}>(
    `INSERT INTO back_in_stock_alerts(variant_id,customer_id,email,unsubscribe_token) VALUES($1,$2,$3,$4)
     ON CONFLICT(variant_id,email) DO UPDATE SET customer_id=COALESCE(EXCLUDED.customer_id,back_in_stock_alerts.customer_id),
       unsubscribe_token=EXCLUDED.unsubscribe_token,status='pending',attempt_count=0,last_error=NULL,resend_email_id=NULL,
       sent_at=NULL,cancelled_at=NULL,consent_at=now(),updated_at=now()
     RETURNING id,status`,
    [variantId,customerId,email,token]
  );
  return NextResponse.json({ok:true,status:rows[0]?.status??"pending",emailEnabled:Boolean(process.env.RESEND_API_KEY&&process.env.RESTOCK_FROM_EMAIL)}, {status:201});
}
