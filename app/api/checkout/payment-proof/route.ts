import {NextRequest,NextResponse} from "next/server";
import {v2 as cloudinary} from "cloudinary";
import {query} from "@/lib/db";
export const runtime="nodejs";
export async function POST(request:NextRequest){
 const form=await request.formData();const orderNumber=String(form.get("orderNumber")??"").trim();const email=String(form.get("email")??"").trim().toLowerCase();const file=form.get("file");
 if(!/^VNR-[A-Z0-9-]{8,64}$/.test(orderNumber)||!/^\S+@\S+\.\S+$/.test(email))return NextResponse.json({error:"Enter the order number and checkout email."},{status:400});
 if(!(file instanceof File)||!file.size)return NextResponse.json({error:"Choose your transfer receipt image."},{status:400});
 if(file.size>5*1024*1024)return NextResponse.json({error:"Receipt images must be 5 MB or smaller."},{status:413});
 if(!["image/jpeg","image/png","image/webp"].includes(file.type))return NextResponse.json({error:"Upload a JPG, PNG or WebP screenshot."},{status:415});
 const bytes=Buffer.from(await file.arrayBuffer());const valid=file.type==="image/jpeg"?bytes[0]===255&&bytes[1]===216&&bytes[2]===255:file.type==="image/png"?bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):bytes.toString("ascii",0,4)==="RIFF"&&bytes.toString("ascii",8,12)==="WEBP";
 if(!valid)return NextResponse.json({error:"This file does not appear to be a valid image."},{status:415});
 const cloudName=process.env.CLOUDINARY_CLOUD_NAME??process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;const apiKey=process.env.CLOUDINARY_API_KEY;const apiSecret=process.env.CLOUDINARY_API_SECRET;
 if(!cloudName||!apiKey||!apiSecret)return NextResponse.json({error:"Receipt storage is not configured."},{status:503});
 const matches=await query<{payment_id:string;status:string}>(`SELECT op.id payment_id,op.status FROM order_payments op JOIN store_orders o ON o.id=op.order_id WHERE o.order_number=$1 AND lower(o.email)=lower($2) AND op.provider='bank_transfer' ORDER BY op.created_at DESC LIMIT 1`,[orderNumber,email]);
 if(!matches.length)return NextResponse.json({error:"We couldn't match that order and email. Check your details."},{status:404});
 if(matches[0].status!=="pending")return NextResponse.json({error:"This payment has already been reviewed. Contact VÉNRO if you need help."},{status:409});
 cloudinary.config({cloud_name:cloudName,api_key:apiKey,api_secret:apiSecret,secure:true});
 try{
  const uploaded=await cloudinary.uploader.upload("data:"+file.type+";base64,"+bytes.toString("base64"),{resource_type:"image",folder:"venro/payment-proofs",public_id:orderNumber.toLowerCase(),overwrite:true,transformation:[{width:1800,height:1800,crop:"limit",quality:"auto",fetch_format:"auto"}]});
  await query("UPDATE order_payments SET proof_url=$1,proof_public_id=$2,proof_uploaded_at=now(),proof_delete_after=NULL,proof_deleted_at=NULL WHERE id=$3 AND status='pending'",[uploaded.secure_url,uploaded.public_id,matches[0].payment_id]);
  return NextResponse.json({ok:true,message:"Payment proof received. Your order remains pending while VÉNRO verifies the transfer."});
 }catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Unable to save payment proof."},{status:503});}
}
