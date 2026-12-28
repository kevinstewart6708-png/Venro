import {NextRequest,NextResponse} from "next/server";
import {isAdmin} from "@/lib/auth";
import {withTransaction,query} from "@/lib/db";
import {sendCustomerPush} from "@/lib/push";
import {settleManualTransfer} from "@/lib/payments";
export const runtime="nodejs";
export async function PATCH(request:NextRequest,{params}:{params:Promise<{id:string}>}){
 if(!await isAdmin())return NextResponse.json({error:"Unauthorized."},{status:401});
 const {id}=await params;const body=await request.json().catch(()=>({}));
 if(!/^[0-9a-f-]{36}$/i.test(id)||!["successful","failed"].includes(body.status))return NextResponse.json({error:"Choose a valid payment decision."},{status:400});
 try{
  if(body.status==="successful"){
   const result=await settleManualTransfer(id);
   const customer=await query<{email:string;order_number:string}>("SELECT email,order_number FROM store_orders WHERE id=$1",[id]);
   if(customer[0]&&!result.alreadyProcessed)void sendCustomerPush(customer[0].email,{title:"Payment confirmed",body:"Your payment for order "+customer[0].order_number+" has been verified.",url:"/account/orders/"+id,tag:"venro-payment-"+id});
   return NextResponse.json({ok:true,status:"successful",...result});
  }
  await withTransaction(async client=>{
   const result=await client.query<{id:string;status:string;provider:string}>(`SELECT id,status,provider FROM order_payments WHERE order_id=$1 ORDER BY created_at DESC LIMIT 1 FOR UPDATE`,[id]);
   const payment=result.rows[0];if(!payment)throw new Error("Payment record not found.");
   if(payment.provider!=="bank_transfer")throw new Error("Only manual bank transfers can be reviewed here.");
   if(payment.status!=="pending")throw new Error("This payment has already been reviewed.");
   await client.query("UPDATE order_payments SET status='failed' WHERE id=$1",[payment.id]);
   await client.query("INSERT INTO store_order_events(order_id,event_type,status,message,customer_visible) VALUES($1,'note','pending','VÉNRO could not verify the bank transfer. Please contact support.',true)",[id]);
  });
  return NextResponse.json({ok:true,status:"failed"});
 }catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Unable to review transfer."},{status:409});}
}
