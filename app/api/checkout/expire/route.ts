import {NextRequest,NextResponse} from "next/server";
import {query,withTransaction} from "@/lib/db";
export const runtime="nodejs";
export async function POST(request:NextRequest){
 const body=await request.json().catch(()=>({}));
 const orderNumber=typeof body.orderNumber==="string"?body.orderNumber.trim():"";
 const email=typeof body.email==="string"?body.email.trim().toLowerCase():"";
 if(!orderNumber||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return NextResponse.json({error:"Invalid payment session."},{status:400});
 try{
  const [rows,settings]=await Promise.all([
   query<{id:string;payment_created_at:string;status:string}>("SELECT o.id,p.created_at AS payment_created_at,p.status FROM store_orders o JOIN order_payments p ON p.order_id=o.id WHERE o.order_number=$1 AND lower(o.email)=lower($2) AND p.provider='bank_transfer' ORDER BY p.created_at DESC LIMIT 1",[orderNumber,email]),
   query<{value:{paymentWindowMinutes?:number}}>("SELECT value FROM store_settings WHERE key='bank_transfer' LIMIT 1")
  ]);
  const payment=rows[0];if(!payment)return NextResponse.json({error:"Payment session not found."},{status:404});
  const minutes=Math.min(60,Math.max(5,Number(settings[0]?.value?.paymentWindowMinutes)||15));
  if(Date.now()-new Date(payment.payment_created_at).getTime()<minutes*60_000)return NextResponse.json({expired:false});
  if(payment.status==="pending")await withTransaction(async client=>{
   await client.query("UPDATE order_payments SET status='failed' WHERE order_id=$1 AND provider='bank_transfer' AND status='pending'",[payment.id]);
   await client.query("UPDATE store_orders SET status='cancelled',updated_at=now() WHERE id=$1 AND status='pending'",[payment.id]);
   await client.query("INSERT INTO store_order_events(order_id,event_type,status,message,customer_visible) VALUES($1,'status','cancelled','The payment window expired before the transfer was confirmed.',true)",[payment.id]);
  });
  return NextResponse.json({expired:true});
 }catch{return NextResponse.json({error:"Unable to close this payment session."},{status:500});}
}
