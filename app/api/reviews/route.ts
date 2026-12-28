import {NextRequest,NextResponse} from "next/server";
import {auth} from "@/lib/auth/server";
import {withTransaction} from "@/lib/db";

export const runtime="nodejs";

export async function POST(request:NextRequest){
 const {data,error}=await auth.getSession();
 const email=data?.user?.email?.trim().toLowerCase();
 if(error||!email)return NextResponse.json({error:"Sign in to review a VÉNRO purchase."},{status:401});
 const body=await request.json().catch(()=>({}));
 const orderId=typeof body.orderId==="string"?body.orderId:"";
 const productId=typeof body.productId==="string"?body.productId:"";
 const rating=Number(body.rating);
 const title=typeof body.title==="string"?body.title.trim():"";
 const review=typeof body.body==="string"?body.body.trim():"";
 if(!/^[0-9a-f-]{36}$/i.test(orderId)||!/^[0-9a-f-]{36}$/i.test(productId)||!Number.isInteger(rating)||rating<1||rating>5||title.length>100||review.length<20||review.length>1500){
  return NextResponse.json({error:"Choose a 1–5 star rating and write a review between 20 and 1,500 characters."},{status:400});
 }
 try{
  const result=await withTransaction(async client=>{
   const orders=await client.query(
    `SELECT o.id,o.customer_id,o.status,
       (SELECT op.status FROM order_payments op WHERE op.order_id=o.id ORDER BY op.created_at DESC LIMIT 1) AS payment_status
     FROM store_orders o
     WHERE o.id=$1 AND lower(o.email)=lower($2)
     FOR UPDATE`,
    [orderId,email]
   );
   if(!orders.rows.length)throw new Error("This order does not belong to your signed-in account.");
   const order=orders.rows[0];
   if(order.status!=="delivered"||order.payment_status!=="successful")throw new Error("Reviews are available after the order is delivered and its payment is verified.");
   if(!order.customer_id)throw new Error("This order is not linked to a customer profile. Contact VÉNRO support.");
   const purchased=await client.query(
    `SELECT 1 FROM store_order_items oi
      JOIN product_variants pv ON pv.id=oi.variant_id
      WHERE oi.order_id=$1 AND pv.product_id=$2 LIMIT 1`,
    [orderId,productId]
   );
   if(!purchased.rows.length)throw new Error("You can only review a product included in this delivered order.");
   const existing=await client.query(
    "SELECT id FROM store_reviews WHERE customer_id=$1 AND product_id=$2 LIMIT 1",
    [order.customer_id,productId]
   );
   if(existing.rows.length)throw new Error("You have already submitted a review for this product.");
   const inserted=await client.query(
    "INSERT INTO store_reviews(product_id,customer_id,rating,title,body,status) VALUES($1,$2,$3,$4,$5,'pending') RETURNING id",
    [productId,order.customer_id,rating,title||null,review]
   );
   return inserted.rows[0];
  });
  return NextResponse.json({ok:true,reviewId:result.id,message:"Thank you. Your review has been sent for moderation."},{status:201});
 }catch(error){
  const message=error instanceof Error?error.message:"Unable to submit your review.";
  return NextResponse.json({error:message},{status:message.includes("already submitted")?409:400});
 }
}
