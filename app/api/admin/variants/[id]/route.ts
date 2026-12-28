import {NextRequest,NextResponse} from "next/server";
import {isAdmin} from "@/lib/auth";
import {withTransaction} from "@/lib/db";
export const runtime="nodejs";
export async function PATCH(request:NextRequest,{params}:{params:Promise<{id:string}>}){
 if(!await isAdmin())return NextResponse.json({error:"Unauthorized."},{status:401});
 const {id}=await params;
 if(!/^[0-9a-f-]{36}$/i.test(id))return NextResponse.json({error:"Invalid variant id."},{status:400});
 const b=await request.json().catch(()=>({}));
 const sku=typeof b.sku==="string"?b.sku.trim().toUpperCase():undefined;
 const size=typeof b.size==="string"?b.size.trim():b.size===null?null:undefined;
 const color=typeof b.color==="string"?b.color.trim():b.color===null?null:undefined;
 const price= b.priceNaira===undefined?undefined:Number(b.priceNaira);
 const stock=b.stockQuantity===undefined?undefined:Number(b.stockQuantity);
 const source=typeof b.sourceUrl==="string"?b.sourceUrl.trim():undefined;
 const notes=typeof b.notes==="string"?b.notes.trim():undefined;
 const review=b.priceReviewStatus;
 if(sku!==undefined&&!/^[A-Z0-9_-]{3,64}$/.test(sku))return NextResponse.json({error:"Enter a valid SKU."},{status:400});
 if(price!==undefined&&(!Number.isFinite(price)||price<0))return NextResponse.json({error:"Enter a valid Naira price."},{status:400});
 if(stock!==undefined&&(!Number.isInteger(stock)||stock<0))return NextResponse.json({error:"Stock must be a whole number greater than or equal to zero."},{status:400});
 if(review!==undefined&&!["unverified","researching","verified","rejected"].includes(review))return NextResponse.json({error:"Invalid price review status."},{status:400});
 if(source){try{const u=new URL(source);if(u.protocol!=="https:")throw new Error();}catch{return NextResponse.json({error:"The comparator URL must use HTTPS."},{status:400});}}
 try{
  await withTransaction(async client=>{
   const current=await client.query("SELECT v.id,p.identity_verified,v.price_minor,v.price_source_url,v.price_notes,v.price_review_status FROM product_variants v JOIN products p ON p.id=v.product_id WHERE v.id=$1 FOR UPDATE OF v,p",[id]);
   if(!current.rows.length)throw new Error("Variant not found.");
   const row=current.rows[0];
   if(review==="verified"){
    const amount=price===undefined?Number(row.price_minor):Math.round(price*100);
    const url=source===undefined?row.price_source_url:source;
    const detail=notes===undefined?row.price_notes:notes;
    if(!row.identity_verified||amount<=0||!url||!detail)throw new Error("Verify the parent product identity and provide this variant's price, HTTPS comparator and review notes before marking it verified.");
   }
   const nextReview=review??row.price_review_status;
   await client.query("UPDATE product_variants SET sku=COALESCE($1,sku),size=COALESCE($2,size),color=COALESCE($3,color),price_minor=COALESCE($4,price_minor),stock_quantity=COALESCE($5,stock_quantity),price_source_url=COALESCE($6,price_source_url),price_notes=COALESCE($7,price_notes),price_review_status=COALESCE($8,price_review_status),price_checked_at=CASE WHEN $8='verified' THEN now() ELSE price_checked_at END,is_active=CASE WHEN $8='verified' THEN true WHEN $8 IN ('unverified','researching','rejected') THEN false ELSE is_active END WHERE id=$9",[sku??null,size===undefined?null:size,color===undefined?null:color,price===undefined?null:Math.round(price*100),stock??null,source??null,notes??null,review??null,id]);
  });
  return NextResponse.json({ok:true});
 }catch(error){return NextResponse.json({error:error instanceof Error?error.message:"Unable to update variant."},{status:400});}
}