import {NextRequest,NextResponse} from "next/server";
import {isAdmin} from "@/lib/auth";
import {withTransaction} from "@/lib/db";

export const runtime="nodejs";

export async function PATCH(request:NextRequest,{params}:{params:Promise<{id:string}>}){
 if(!await isAdmin())return NextResponse.json({error:"Unauthorized."},{status:401});
 const {id}=await params;
 if(!/^[0-9a-f-]{36}$/i.test(id))return NextResponse.json({error:"Invalid product id."},{status:400});
 const body=await request.json().catch(()=>({}));
 const status=body.status;
 const name=typeof body.name==="string"?body.name.trim():undefined;
 const description=typeof body.description==="string"?body.description.trim():undefined;
 const materialDetails=typeof body.materialDetails==="string"?body.materialDetails.trim():undefined;
 const fitNotes=typeof body.fitNotes==="string"?body.fitNotes.trim():undefined;
 const sizeGuide=typeof body.sizeGuide==="string"?body.sizeGuide.trim():undefined;
 const careInstructions=typeof body.careInstructions==="string"?body.careInstructions.trim():undefined;
 const originDetails=typeof body.originDetails==="string"?body.originDetails.trim():undefined;
 const identityVerified=typeof body.identityVerified==="boolean"?body.identityVerified:undefined;
 const variantId=typeof body.variantId==="string"?body.variantId:undefined;
 const priceMinor=body.priceMinor===undefined?undefined:Number(body.priceMinor);
 const stockQuantity=body.stockQuantity===undefined?undefined:Number(body.stockQuantity);
 const requestedReview=body.priceReviewStatus;
 const sourceUrl=typeof body.priceSourceUrl==="string"?body.priceSourceUrl.trim():undefined;
 const notes=typeof body.priceNotes==="string"?body.priceNotes.trim():undefined;

 if(status!==undefined&&!["draft","active","archived"].includes(status))return NextResponse.json({error:"Invalid publication status."},{status:400});
 if(priceMinor!==undefined&&(!Number.isSafeInteger(priceMinor)||priceMinor<0))return NextResponse.json({error:"Price must be a non-negative integer in kobo."},{status:400});
 if(stockQuantity!==undefined&&(!Number.isInteger(stockQuantity)||stockQuantity<0))return NextResponse.json({error:"Stock must be a non-negative whole number."},{status:400});
 if(requestedReview!==undefined&&!["unverified","researching","verified","rejected"].includes(requestedReview))return NextResponse.json({error:"Invalid price review status."},{status:400});

 try{
  await withTransaction(async client=>{
   const current=await client.query("SELECT identity_verified,status FROM products WHERE id=$1 FOR UPDATE",[id]);
   if(!current.rows.length)throw new Error("Product not found.");
   const nextIdentity=identityVerified??current.rows[0].identity_verified;
   const identityRevoked=current.rows[0].identity_verified===true&&identityVerified===false;
   const variant=variantId
    ?await client.query("SELECT id,price_minor,price_source_url,price_notes,price_review_status FROM product_variants WHERE id=$1 AND product_id=$2 FOR UPDATE",[variantId,id])
    :await client.query("SELECT id,price_minor,price_source_url,price_notes,price_review_status FROM product_variants WHERE product_id=$1 ORDER BY created_at LIMIT 1 FOR UPDATE",[id]);
   if(!variant.rows.length)throw new Error("Product variant not found.");
   const target=variant.rows[0];
   const changedPrice=priceMinor!==undefined&&priceMinor!==Number(target.price_minor);
   const changedSource=sourceUrl!==undefined&&sourceUrl!==(target.price_source_url??"");
   const changedNotes=notes!==undefined&&notes!==(target.price_notes??"");
   const evidenceChanged=changedPrice||changedSource||changedNotes;
   // Evidence changes invalidate a previous approval, even if an old client still submits "verified".
   const nextReview=target.price_review_status==="verified"&&(evidenceChanged||identityRevoked)?"researching":(requestedReview??target.price_review_status);
   const nextPrice=priceMinor??Number(target.price_minor);
   const nextSource=sourceUrl===undefined?(target.price_source_url??""):sourceUrl;
   const nextNotes=notes===undefined?(target.price_notes??""):notes;

   if(nextReview==="verified"){
    let validSource=false;
    try{const u=new URL(nextSource);validSource=u.protocol==="https:";}catch{}
    if(!nextIdentity||nextPrice<=0||!validSource||!nextNotes)throw new Error("Verify the exact product identity, enter its individual selling price, add an HTTPS comparator and product-specific review notes before approving this price.");
   }

   await client.query(
    `UPDATE product_variants
       SET price_minor=COALESCE($1,price_minor),
           stock_quantity=COALESCE($2,stock_quantity),
           price_review_status=$3,
           price_source_url=CASE WHEN $4 THEN NULLIF($5,'') ELSE price_source_url END,
           price_notes=CASE WHEN $6 THEN NULLIF($7,'') ELSE price_notes END,
           price_checked_at=CASE WHEN $3='verified' THEN now() WHEN $8 THEN NULL ELSE price_checked_at END,
           is_active=CASE WHEN $3='verified' THEN true WHEN $3 IN ('unverified','researching','rejected') THEN false ELSE is_active END
     WHERE id=$9`,
    [priceMinor??null,stockQuantity??null,nextReview,sourceUrl!==undefined,sourceUrl??null,notes!==undefined,notes??null,evidenceChanged,target.id]
   );

   if(identityRevoked){
    await client.query(
     "UPDATE product_variants SET price_review_status=CASE WHEN price_review_status='verified' THEN 'researching' ELSE price_review_status END,is_active=false,price_checked_at=CASE WHEN price_review_status='verified' THEN NULL ELSE price_checked_at END WHERE product_id=$1",
     [id]
    );
   }

   const auditReview=identityRevoked&&target.price_review_status==="verified"?"researching":nextReview;
   if(evidenceChanged||auditReview!==target.price_review_status){
    const reason=changedPrice?"Suggested price changed":changedSource?"Comparator URL changed":changedNotes?"Price research notes changed":identityRevoked?"Product identity approval withdrawn":"Price review status changed";
    await client.query(
     "INSERT INTO store_price_audit(variant_id,previous_price_minor,new_price_minor,previous_source_url,new_source_url,previous_review_status,new_review_status,changed_by,reason) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)",
     [target.id,Number(target.price_minor),nextPrice,target.price_source_url??null,nextSource||null,target.price_review_status,auditReview,process.env.ADMIN_EMAIL??"store admin",reason]
    );
   }

   const approvedSiblings=await client.query<{count:string}>(
    "SELECT count(*)::text AS count FROM product_variants WHERE product_id=$1 AND id<>$2 AND is_active=true AND price_review_status='verified'",
    [id,target.id]
   );
   const approvedAfter=Number(approvedSiblings.rows[0]?.count??0)+(nextReview==="verified"?1:0);
   const losesLastApproval=target.price_review_status==="verified"&&evidenceChanged&&current.rows[0].status==="active"&&approvedAfter===0;
   // If the edited variant was the product's last approved price, automatically return the product to draft.
   const nextStatus=identityRevoked||losesLastApproval?"draft":(status??current.rows[0].status);
   if(nextStatus==="active"&&(!nextIdentity||approvedAfter===0))throw new Error("A product cannot be published until its identity and at least one individual variant price are verified.");
   await client.query(
    `UPDATE products SET
       name=COALESCE($1,name),description=COALESCE($2,description),
       identity_verified=COALESCE($3,identity_verified),status=COALESCE($4,status),
       material_details=COALESCE($5,material_details),fit_notes=COALESCE($6,fit_notes),
       size_guide=COALESCE($7,size_guide),care_instructions=COALESCE($8,care_instructions),
       origin_details=COALESCE($9,origin_details),updated_at=now()
     WHERE id=$10`,
    [name??null,description??null,identityVerified??null,nextStatus===current.rows[0].status?(status??null):nextStatus,materialDetails??null,fitNotes??null,sizeGuide??null,careInstructions??null,originDetails??null,id]
   );
  });
  return NextResponse.json({ok:true});
 }catch(error){
  return NextResponse.json({error:error instanceof Error?error.message:"Unable to update product."},{status:400});
 }
}
