import {NextRequest,NextResponse} from "next/server";
import {isAdmin} from "@/lib/auth";
import {query,withTransaction} from "@/lib/db";
import {sendCustomerPush} from "@/lib/push";
export const runtime="nodejs";
const transitions:Record<string,string[]>={pending:["confirmed","cancelled"],confirmed:["processing"],processing:["shipped"],shipped:["delivered"],delivered:[],cancelled:[],refunded:[]};
const messages:Record<string,string>={confirmed:"Your payment has been confirmed and the order is being prepared.",processing:"Your order is being prepared for dispatch.",shipped:"Your order has been shipped.",delivered:"Your order has been delivered.",cancelled:"Your order has been cancelled."};
export async function PATCH(request:NextRequest,{params}:{params:Promise<{id:string}>}){
 if(!await isAdmin())return NextResponse.json({error:"Unauthorized."},{status:401});
 const {id}=await params;const body=await request.json().catch(()=>({}));
 if(!/^[0-9a-f-]{36}$/i.test(id))return NextResponse.json({error:"Invalid order."},{status:400});
 const status=typeof body.status==="string"?body.status:null;
 const carrier=typeof body.carrier==="string"?body.carrier.trim().slice(0,100):null;
 const trackingNumber=typeof body.trackingNumber==="string"?body.trackingNumber.trim().slice(0,120):null;
 if(!status&&carrier===null&&trackingNumber===null)return NextResponse.json({error:"No order changes supplied."},{status:400});
 const current=await query<{status:string;shipping_carrier:string|null;tracking_number:string|null;email:string;order_number:string}>("SELECT status,shipping_carrier,tracking_number,email,order_number FROM store_orders WHERE id=$1",[id]);
 if(!current.length)return NextResponse.json({error:"Order not found."},{status:404});
 if(status){
  if(!(transitions[current[0].status]??[]).includes(status))return NextResponse.json({error:"This order status transition is not allowed."},{status:409});
  const payment=await query<{status:string}>("SELECT status FROM order_payments WHERE order_id=$1 ORDER BY created_at DESC LIMIT 1",[id]);
  if(status==="cancelled"&&payment[0]?.status==="successful")return NextResponse.json({error:"Refund the verified payment from the order detail page before cancelling this order."},{status:409});
  if(status!=="cancelled"&&payment[0]?.status!=="successful")return NextResponse.json({error:"An order cannot be fulfilled until its payment is verified."},{status:409});
 }
 if((carrier!==null||trackingNumber!==null)&&(!carrier||!trackingNumber))return NextResponse.json({error:"Enter both the delivery carrier and tracking number."},{status:400});
 try{
  await withTransaction(async client=>{
   if(status){
    await client.query("UPDATE store_orders SET status=$1,updated_at=now(),shipped_at=CASE WHEN $1='shipped' THEN COALESCE(shipped_at,now()) ELSE shipped_at END,delivered_at=CASE WHEN $1='delivered' THEN COALESCE(delivered_at,now()) ELSE delivered_at END WHERE id=$2",[status,id]);
    await client.query("INSERT INTO store_order_events(order_id,event_type,status,message,customer_visible) VALUES($1,'status',$2,$3,true)",[id,status,messages[status]??("Order status: "+status)]);
   }
   if(carrier!==null||trackingNumber!==null){
    await client.query("UPDATE store_orders SET shipping_carrier=$1,tracking_number=$2,updated_at=now() WHERE id=$3",[carrier,trackingNumber,id]);
    await client.query("INSERT INTO store_order_events(order_id,event_type,message,customer_visible) VALUES($1,'tracking',$2,true)",[id,"Shipment tracking details have been added or updated."]);
   }
  });
  if(status){const body=messages[status]??("Your order status is now "+status.replaceAll("_"," ")+".");void sendCustomerPush(current[0].email,{title:"VÉNRO order update",body,url:"/account/orders/"+id,tag:"venro-order-"+id});}
  if(carrier!==null||trackingNumber!==null){void sendCustomerPush(current[0].email,{title:"Your VÉNRO delivery details are ready",body:"Tracking information has been added to order "+current[0].order_number+".",url:"/account/orders/"+id,tag:"venro-tracking-"+id});}
  return NextResponse.json({ok:true});
 }catch{return NextResponse.json({error:"Unable to save the order update."},{status:500});}
}
