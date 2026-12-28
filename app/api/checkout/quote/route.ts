import {NextRequest,NextResponse} from "next/server";
import {query} from "@/lib/db";
export const runtime="nodejs";
type Line={price_minor:string;currency:string;quantity:number};
export async function POST(request:NextRequest){
 const body=await request.json().catch(()=>({}));
 const state=typeof body.state==="string"?body.state.trim():"";
 const couponCode=typeof body.couponCode==="string"?body.couponCode.trim().toUpperCase():"";
 if(!state)return NextResponse.json({error:"Enter your delivery state to calculate shipping."},{status:400});
 const token=request.cookies.get("venro_cart")?.value;
 if(!token)return NextResponse.json({error:"Your bag is empty."},{status:400});
 try{
  const lines=await query<Line>(`SELECT pv.price_minor::text,pv.currency::text,ci.quantity FROM shopping_carts sc JOIN cart_items ci ON ci.cart_id=sc.id JOIN product_variants pv ON pv.id=ci.variant_id JOIN products p ON p.id=pv.product_id WHERE sc.session_token=$1 AND sc.expires_at>now() AND p.status='active' AND p.identity_verified=true AND pv.is_active AND pv.price_review_status='verified'`,[token]);
  if(!lines.length)return NextResponse.json({error:"Your bag has no available products."},{status:400});
  const currency=lines[0].currency;
  if(lines.some(line=>line.currency!==currency))return NextResponse.json({error:"Your bag contains mixed currencies."},{status:400});
  const subtotal=lines.reduce((sum,line)=>sum+Number(line.price_minor)*line.quantity,0);
  const zones=await query<{name:string;fee_minor:string;free_over_minor:string|null}>(`SELECT name,fee_minor::text,free_over_minor::text FROM store_shipping_zones WHERE country_code='NG' AND is_active AND (cardinality(states)=0 OR EXISTS(SELECT 1 FROM unnest(states) state_name WHERE lower(state_name)=lower($1))) ORDER BY cardinality(states) DESC LIMIT 1`,[state]);
  if(!zones.length)return NextResponse.json({error:"Delivery is not available in this state yet. Please contact VÉNRO before placing your order."},{status:400});
  let discount=0;
  if(couponCode){
   const coupons=await query<{discount_type:string;discount_value:string;minimum_order_minor:string;usage_limit:number|null;used_count:number}>(`SELECT discount_type,discount_value::text,minimum_order_minor::text,usage_limit,used_count FROM store_coupons WHERE code=$1 AND is_active AND (starts_at IS NULL OR starts_at<=now()) AND (expires_at IS NULL OR expires_at>now()) LIMIT 1`,[couponCode]);
   if(!coupons.length)return NextResponse.json({error:"This discount code is invalid or expired."},{status:400});
   const coupon=coupons[0];
   if(coupon.usage_limit!==null&&Number(coupon.used_count)>=Number(coupon.usage_limit))return NextResponse.json({error:"This discount code has reached its usage limit."},{status:400});
   if(subtotal<Number(coupon.minimum_order_minor??0))return NextResponse.json({error:"Your bag does not meet the minimum order for this discount."},{status:400});
   discount=coupon.discount_type==="percentage"?Math.floor(subtotal*Number(coupon.discount_value)/100):Math.min(subtotal,Number(coupon.discount_value));
  }
  const zone=zones[0];const free=zone.free_over_minor!==null&&subtotal>=Number(zone.free_over_minor);
  const shipping=free?0:Number(zone.fee_minor);const taxable=Math.max(0,subtotal-discount+shipping);const tax=Math.round(taxable*.075);
  return NextResponse.json({quote:{subtotalMinor:subtotal,shippingMinor:shipping,discountMinor:discount,taxMinor:tax,totalMinor:taxable+tax,currency,shippingName:zone.name,freeShipping:free}});
 }catch{return NextResponse.json({error:"Unable to calculate your delivery total right now."},{status:500});}
}
