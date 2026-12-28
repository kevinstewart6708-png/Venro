import {NextRequest,NextResponse} from "next/server";
import {isAdmin} from "@/lib/auth";
import {withTransaction} from "@/lib/db";
export const runtime="nodejs";
export async function PATCH(request:NextRequest,{params}:{params:Promise<{id:string}>}){
 if(!await isAdmin())return NextResponse.json({error:"Unauthorized."},{status:401});
 const {id}=await params;const body=await request.json().catch(()=>({}));
 if(!/^[0-9a-f-]{36}$/i.test(id)||!["successful","failed"].includes(body.status))return NextResponse.json({error:"Choose a valid payment decision."},{status:400});
 try{
  await withTransaction(async client=>{
   const result=await client.query<{id:string;status:string;provider:string}>(`SELECT id,status,provider FROM order_payments WHERE order_id=$1 ORDER BY created_at DESC LIMIT 1 FOR UPDATE`,[id]);
   const payment=result.rows[0];if(!payment)throw new Error("Payment record not found.");
   if(payment.provider!=="bank_transfer")throw new Error("Only manual bank transfers can be reviewed here.");
   if(payment.status!=="pending")throw new Error("This payment has already been reviewed.");
   await client.query("UPDATE order_payments SET status=$1,paid_at=CASE WHEN $1='successful' THEN now() ELSE paid_at END WHERE id=$2",[body.status,payment.id]);
   if(body.status==="successful"){
    await client.query("UPDATE store_orders SET status='confirmed',updated_at=now() WHERE id=$1 AND status='pending'",[id]);
    await client.query("INSERT INTO store_order_events(order_id,event_type,status,message,customer_visible) VALUES($1,'status','confirmed','Your bank transfer has been verified. Your order is confirmed.',true)",[id]);
   }else{
    await client.query("INSERT INTO store_order_events(order_id,event_type,status,message,customer_visible) VALUES($1,'note','pending','VÉNRO could not verify the bank transfer. Please contact support.',true)",[id]);
   }
  });
  return NextResponse.json({ok:true,status:body.status});
 }catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Unable to review transfer."},{status:409});}
}
