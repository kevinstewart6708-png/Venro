import {withTransaction,query} from "@/lib/db";
export async function settlePaystackReference(reference:string,cartToken?:string){
 const secret=process.env.PAYSTACK_SECRET_KEY;
 if(!secret)throw new Error("Payments are not configured.");
 const response=await fetch("https://api.paystack.co/transaction/verify/"+encodeURIComponent(reference),{headers:{Authorization:"Bearer "+secret},cache:"no-store"});
 const payload=await response.json();
 if(!response.ok||!payload.status||payload.data?.status!=="success")throw new Error("Payment has not been verified as successful.");
 const tx=payload.data;
 const payments=await query<{id:string;order_id:string;amount_minor:string;currency:string;status:string;order_number:string;cart_session_token:string|null}>(`SELECT op.id,op.order_id,op.amount_minor::text,op.currency::text,op.status,o.order_number,o.cart_session_token FROM order_payments op JOIN store_orders o ON o.id=op.order_id WHERE op.provider='paystack' AND op.provider_reference=$1 LIMIT 1`,[reference]);
 if(!payments.length)throw new Error("Payment reference was not found.");
 const payment=payments[0];
 if(Number(tx.amount)!==Number(payment.amount_minor)||tx.currency!==payment.currency)throw new Error("The verified payment amount does not match the order.");
 const result=await withTransaction(async client=>{
  const locked=await client.query("SELECT status FROM order_payments WHERE id=$1 FOR UPDATE",[payment.id]);
  if(!locked.rows.length)throw new Error("Payment record not found.");
  if(["successful","refunded"].includes(locked.rows[0].status))return {alreadyProcessed:true,stockReview:false,pointsEarned:0};
  const lines=await client.query<{variant_id:string;quantity:number;product_name:string}>(`SELECT variant_id,quantity,product_name FROM store_order_items WHERE order_id=$1`,[payment.order_id]);
  let stockReview=false;
  for(const line of lines.rows){if(!line.variant_id)continue;const available=await client.query("SELECT stock_quantity FROM product_variants WHERE id=$1 FOR UPDATE",[line.variant_id]);if(!available.rows.length||available.rows[0].stock_quantity<line.quantity){stockReview=true;break;}}
  if(!stockReview){for(const line of lines.rows){if(line.variant_id)await client.query("UPDATE product_variants SET stock_quantity=stock_quantity-$1 WHERE id=$2",[line.quantity,line.variant_id]);}}
  await client.query("UPDATE order_payments SET status='successful',paid_at=now(),proof_delete_after=CASE WHEN proof_public_id IS NOT NULL THEN COALESCE(proof_delete_after,now()+interval '30 days') ELSE proof_delete_after END WHERE id=$1",[payment.id]);
  await client.query("UPDATE store_orders SET status=$1,updated_at=now(),customer_note=CASE WHEN $2 THEN concat_ws(' | ',customer_note,'Payment verified; inventory review required') ELSE customer_note END WHERE id=$3",[stockReview?"pending":"confirmed",stockReview,payment.order_id]);
  await client.query("INSERT INTO store_order_events(order_id,event_type,status,message,customer_visible) VALUES($1,'status',$2,$3,true)",[payment.order_id,stockReview?"pending":"confirmed",stockReview?"Your payment is verified. Our team is checking a stock allocation before dispatch.":"Your payment has been confirmed and your order is being prepared."]);
  await client.query("UPDATE store_coupons SET used_count=used_count+1 WHERE code=(SELECT coupon_code FROM store_orders WHERE id=$1) AND coupon_code IS NOT NULL",[payment.order_id]);
  const customer=await client.query<{customer_id:string|null;total_minor:string}>( "SELECT customer_id,total_minor::text FROM store_orders WHERE id=$1",[payment.order_id]);
  let pointsEarned=0;
  if(customer.rows[0]?.customer_id){
   pointsEarned=Math.floor(Number(customer.rows[0].total_minor)/100000);
   if(pointsEarned>0){
    const ledger=await client.query(`INSERT INTO customer_loyalty_ledger(customer_id,order_id,points,event_type,note) VALUES($1,$2,$3,'earned','1 point per ₦1,000 of verified order spend') ON CONFLICT DO NOTHING RETURNING points`,[customer.rows[0].customer_id,payment.order_id,pointsEarned]);
    if(ledger.rows.length){
     await client.query(`INSERT INTO customer_loyalty_accounts(customer_id,points_balance,lifetime_points,tier) VALUES($1,$2,$2,CASE WHEN $2>=1000 THEN 'ICON' WHEN $2>=250 THEN 'MOTION' ELSE 'FOUNDATION' END) ON CONFLICT(customer_id) DO UPDATE SET points_balance=customer_loyalty_accounts.points_balance+EXCLUDED.points_balance,lifetime_points=customer_loyalty_accounts.lifetime_points+EXCLUDED.lifetime_points,tier=CASE WHEN customer_loyalty_accounts.lifetime_points+EXCLUDED.lifetime_points>=1000 THEN 'ICON' WHEN customer_loyalty_accounts.lifetime_points+EXCLUDED.lifetime_points>=250 THEN 'MOTION' ELSE 'FOUNDATION' END,updated_at=now()`,[customer.rows[0].customer_id,pointsEarned]);
    }else pointsEarned=0;
   }
  }
  const sessionToken=cartToken||payment.cart_session_token;if(sessionToken)await client.query("DELETE FROM cart_items ci USING shopping_carts sc WHERE ci.cart_id=sc.id AND sc.session_token=$1",[sessionToken]);
  return {alreadyProcessed:false,stockReview,pointsEarned};
 });
 return {orderNumber:payment.order_number,...result};
}

export async function settleManualTransfer(orderId:string){
 const payments=await query<{id:string;order_id:string;status:string;provider:string;order_number:string}>(`SELECT op.id,op.order_id,op.status,op.provider,o.order_number FROM order_payments op JOIN store_orders o ON o.id=op.order_id WHERE op.provider='bank_transfer' AND op.order_id=$1 ORDER BY op.created_at DESC LIMIT 1`,[orderId]);
 if(!payments.length)throw new Error("Manual transfer payment was not found.");
 const payment=payments[0];if(payment.status==="successful")return {orderNumber:payment.order_number,alreadyProcessed:true,stockReview:false,pointsEarned:0};if(payment.status!=="pending")throw new Error("This transfer is no longer awaiting verification.");
 const result=await withTransaction(async client=>{
  const locked=await client.query("SELECT status,provider FROM order_payments WHERE id=$1 FOR UPDATE",[payment.id]);
  if(!locked.rows.length||locked.rows[0].provider!=="bank_transfer")throw new Error("Manual transfer record not found.");
  if(locked.rows[0].status==="successful")return {alreadyProcessed:true,stockReview:false,pointsEarned:0};
  if(locked.rows[0].status!=="pending")throw new Error("This transfer is no longer awaiting verification.");
  const lines=await client.query<{variant_id:string|null;quantity:number;product_name:string}>(`SELECT variant_id,quantity,product_name FROM store_order_items WHERE order_id=$1`,[orderId]);
  const cart=await client.query<{cart_session_token:string|null}>("SELECT cart_session_token FROM store_orders WHERE id=$1",[orderId]);
  let stockReview=false;
  for(const line of lines.rows){if(!line.variant_id)continue;const available=await client.query("SELECT stock_quantity FROM product_variants WHERE id=$1 FOR UPDATE",[line.variant_id]);if(!available.rows.length||available.rows[0].stock_quantity<line.quantity){stockReview=true;break;}}
  if(!stockReview){for(const line of lines.rows){if(line.variant_id)await client.query("UPDATE product_variants SET stock_quantity=stock_quantity-$1 WHERE id=$2",[line.quantity,line.variant_id]);}}
  await client.query("UPDATE order_payments SET status='successful',paid_at=now(),proof_delete_after=CASE WHEN proof_public_id IS NOT NULL THEN COALESCE(proof_delete_after,now()+interval '30 days') ELSE proof_delete_after END WHERE id=$1",[payment.id]);
  await client.query("UPDATE store_orders SET status=$1,updated_at=now(),customer_note=CASE WHEN $2 THEN concat_ws(' | ',customer_note,'Bank transfer verified; inventory review required') ELSE customer_note END WHERE id=$3",[stockReview?"pending":"confirmed",stockReview,orderId]);
  await client.query("INSERT INTO store_order_events(order_id,event_type,status,message,customer_visible) VALUES($1,'status',$2,$3,true)",[orderId,stockReview?"pending":"confirmed",stockReview?"Your bank transfer is verified. Our team is checking a stock allocation before dispatch.":"Your bank transfer has been verified and your order is confirmed."]);
  await client.query("UPDATE store_coupons SET used_count=used_count+1 WHERE code=(SELECT coupon_code FROM store_orders WHERE id=$1) AND coupon_code IS NOT NULL",[orderId]);
  const customer=await client.query<{customer_id:string|null;total_minor:string}>("SELECT customer_id,total_minor::text FROM store_orders WHERE id=$1",[orderId]);
  let pointsEarned=0;
  if(customer.rows[0]?.customer_id){
   pointsEarned=Math.floor(Number(customer.rows[0].total_minor)/100000);
   if(pointsEarned>0){
    const ledger=await client.query(`INSERT INTO customer_loyalty_ledger(customer_id,order_id,points,event_type,note) VALUES($1,$2,$3,'earned','1 point per ₦1,000 of verified order spend') ON CONFLICT DO NOTHING RETURNING points`,[customer.rows[0].customer_id,orderId,pointsEarned]);
    if(ledger.rows.length){
     await client.query(`INSERT INTO customer_loyalty_accounts(customer_id,points_balance,lifetime_points,tier) VALUES($1,$2,$2,CASE WHEN $2>=1000 THEN 'ICON' WHEN $2>=250 THEN 'MOTION' ELSE 'FOUNDATION' END) ON CONFLICT(customer_id) DO UPDATE SET points_balance=customer_loyalty_accounts.points_balance+EXCLUDED.points_balance,lifetime_points=customer_loyalty_accounts.lifetime_points+EXCLUDED.lifetime_points,tier=CASE WHEN customer_loyalty_accounts.lifetime_points+EXCLUDED.lifetime_points>=1000 THEN 'ICON' WHEN customer_loyalty_accounts.lifetime_points+EXCLUDED.lifetime_points>=250 THEN 'MOTION' ELSE 'FOUNDATION' END,updated_at=now()`,[customer.rows[0].customer_id,pointsEarned]);
    }else pointsEarned=0;
   }
  }
  const cartToken=cart.rows[0]?.cart_session_token;if(cartToken)await client.query("DELETE FROM cart_items ci USING shopping_carts sc WHERE ci.cart_id=sc.id AND sc.session_token=$1",[cartToken]);
  return {alreadyProcessed:false,stockReview,pointsEarned};
 });
 return {orderNumber:payment.order_number,...result};
}
