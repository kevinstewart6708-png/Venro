import {NextRequest,NextResponse} from "next/server";
import {isAdmin} from "@/lib/auth";
import {withTransaction} from "@/lib/db";
import {sendBackInStockAlerts} from "@/lib/restock-notifications";

export const runtime="nodejs";

export async function PATCH(request:NextRequest,{params}:{params:Promise<{id:string}>}){
 if(!await isAdmin())return NextResponse.json({error:"Unauthorized."},{status:401});
 const {id}=await params;
 if(!/^[0-9a-f-]{36}$/i.test(id))return NextResponse.json({error:"Invalid variant id."},{status:400});
 const body=await request.json().catch(()=>({}));
 const sku=typeof body.sku==="string"?body.sku.trim().toUpperCase():undefined;
 const size=typeof body.size==="string"?body.size.trim():body.size===null?null:undefined;
 const color=typeof body.color==="string"?body.color.trim():body.color===null?null:undefined;
 const price=body.priceNaira===undefined?undefined:Number(body.priceNaira);
 const stock=body.stockQuantity===undefined?undefined:Number(body.stockQuantity);
 const source=typeof body.sourceUrl==="string"?body.sourceUrl.trim():undefined;
 const notes=typeof body.notes==="string"?body.notes.trim():undefined;
 const requestedReview=body.priceReviewStatus;

 if(sku!==undefined&&!/^[A-Z0-9_-]{3,64}$/.test(sku))return NextResponse.json({error:"Enter a valid SKU."},{status:400});
 if(price!==undefined&&(!Number.isFinite(price)||price<0||!Number.isSafeInteger(Math.round(price*100))))return NextResponse.json({error:"Enter a valid Naira price."},{status:400});
 if(stock!==undefined&&(!Number.isInteger(stock)||stock<0))return NextResponse.json({error:"Stock must be a whole number greater than or equal to zero."},{status:400});
 if(requestedReview!==undefined&&!["unverified","researching","verified","rejected"].includes(requestedReview))return NextResponse.json({error:"Invalid price review status."},{status:400});
 if(source){try{const u=new URL(source);if(u.protocol!=="https:")throw new Error();}catch{return NextResponse.json({error:"The comparator URL must use HTTPS."},{status:400});}}

 let restock:{variantId:string;productName:string;productSlug:string;variantLabel:string}|null=null;
 try{
  await withTransaction(async client=>{
   const current=await client.query(
    "SELECT v.id,p.identity_verified,p.status AS product_status,p.name AS product_name,p.slug AS product_slug,v.sku,v.size,v.color,v.price_minor,v.price_source_url,v.price_notes,v.price_review_status,v.stock_quantity,v.is_active FROM product_variants v JOIN products p ON p.id=v.product_id WHERE v.id=$1 FOR UPDATE OF v,p",
    [id]
   );
   if(!current.rows.length)throw new Error("Variant not found.");
   const row=current.rows[0];
   const nextPrice=price===undefined?Number(row.price_minor):Math.round(price*100);
   const nextSource=source===undefined?(row.price_source_url??""):source;
   const nextNotes=notes===undefined?(row.price_notes??""):notes;
   const nextSize=size===undefined?row.size:size;
   const nextColor=color===undefined?row.color:color;
   const evidenceChanged=nextPrice!==Number(row.price_minor)||nextSource!==(row.price_source_url??"")||nextNotes!==(row.price_notes??"")||nextSize!==row.size||nextColor!==row.color;
   // Changing any evidence on an approved variant automatically returns it to research.
   const nextReview=row.price_review_status==="verified"&&evidenceChanged?"researching":(requestedReview??row.price_review_status);
   if(nextReview==="verified"){
    let validSource=false;
    try{const url=new URL(nextSource);validSource=url.protocol==="https:";}catch{}
    if(!row.identity_verified||nextPrice<=0||!validSource||!nextNotes){
     throw new Error("Verify the parent product identity and provide this variant's individual price, HTTPS comparator and review notes before approval.");
    }
   }
   if(evidenceChanged||nextReview!==row.price_review_status){
    const reason=nextPrice!==Number(row.price_minor)?"Suggested price changed":nextSource!==(row.price_source_url??"")?"Comparator URL changed":nextNotes!==(row.price_notes??"")?"Price research notes changed":nextSize!==row.size?"Variant size changed":nextColor!==row.color?"Variant colour changed":"Price review status changed";
    await client.query(
     "INSERT INTO store_price_audit(variant_id,previous_price_minor,new_price_minor,previous_source_url,new_source_url,previous_review_status,new_review_status,changed_by,reason) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)",
     [id,Number(row.price_minor),nextPrice,row.price_source_url??null,nextSource||null,row.price_review_status,nextReview,process.env.ADMIN_EMAIL??"store admin",reason]
    );
   }
   const nextStock=stock===undefined?Number(row.stock_quantity):stock;
   if(Number(row.stock_quantity)<=0&&nextStock>0&&row.product_status==="active"&&row.identity_verified&&nextReview==="verified"){
    restock={variantId:id,productName:row.product_name,productSlug:row.product_slug,variantLabel:[nextSize,nextColor].filter(Boolean).join(" / ")||"Standard"};
   }
   await client.query(
    `UPDATE product_variants SET
       sku=COALESCE($1,sku),size=COALESCE($2,size),color=COALESCE($3,color),
       price_minor=COALESCE($4,price_minor),stock_quantity=COALESCE($5,stock_quantity),
       price_source_url=CASE WHEN $6 THEN NULLIF($7,'') ELSE price_source_url END,
       price_notes=CASE WHEN $8 THEN NULLIF($9,'') ELSE price_notes END,
       price_review_status=$10,
       price_checked_at=CASE WHEN $10='verified' THEN now() WHEN $11 THEN NULL ELSE price_checked_at END,
       is_active=CASE WHEN $10='verified' THEN true WHEN $10 IN ('unverified','researching','rejected') THEN false ELSE is_active END
     WHERE id=$12`,
    [sku??null,size===undefined?null:size,color===undefined?null:color,price===undefined?null:Math.round(price*100),stock??null,source!==undefined,source??null,notes!==undefined,notes??null,nextReview,evidenceChanged,id]
   );
  });
  let restockResult:{configured:boolean;sent:number;failed:number}|null=null;
  if(restock){try{restockResult=await sendBackInStockAlerts(restock);}catch(error){console.error("VÉNRO restock email dispatch failed",error);}}
  return NextResponse.json({ok:true,restockEmailsSent:restockResult?.sent??0,restockEmailConfigured:restockResult?.configured??Boolean(process.env.RESEND_API_KEY&&process.env.RESTOCK_FROM_EMAIL)});
 }catch(error){
  return NextResponse.json({error:error instanceof Error?error.message:"Unable to update variant."},{status:400});
 }
}
