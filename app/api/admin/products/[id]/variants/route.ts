import {NextRequest,NextResponse} from "next/server";
import {isAdmin} from "@/lib/auth";
import {query} from "@/lib/db";
export const runtime="nodejs";
export async function POST(request:NextRequest,{params}:{params:Promise<{id:string}>}){
 if(!await isAdmin())return NextResponse.json({error:"Unauthorized."},{status:401});
 const {id}=await params;
 if(!/^[0-9a-f-]{36}$/i.test(id))return NextResponse.json({error:"Invalid product id."},{status:400});
 const b=await request.json().catch(()=>({}));
 const sku=typeof b.sku==="string"?b.sku.trim().toUpperCase():"";
 const size=typeof b.size==="string"?b.size.trim():null;
 const color=typeof b.color==="string"?b.color.trim():null;
 const price=Number(b.priceNaira);
 const stock=Number(b.stockQuantity??0);
 const source=typeof b.sourceUrl==="string"?b.sourceUrl.trim():"";
 const notes=typeof b.notes==="string"?b.notes.trim():"";
 if(!/^[A-Z0-9_-]{3,64}$/.test(sku)||!Number.isFinite(price)||price<0||!Number.isInteger(stock)||stock<0)return NextResponse.json({error:"Enter a unique SKU, valid Naira price and whole-number stock quantity."},{status:400});
 if(source){try{const u=new URL(source);if(u.protocol!=="https:")throw new Error();}catch{return NextResponse.json({error:"The comparator URL must use HTTPS."},{status:400});}}
 const rows=await query<{identity_verified:boolean}>("SELECT identity_verified FROM products WHERE id=$1",[id]);
 if(!rows.length)return NextResponse.json({error:"Product not found."},{status:404});
 const review=source&&notes&&price>0?"researching":"unverified";
 try{
  const saved=await query("INSERT INTO product_variants(product_id,sku,size,color,price_minor,currency,stock_quantity,is_active,price_review_status,price_source_url,price_notes) VALUES($1,$2,$3,$4,$5,'NGN',$6,false,$7,$8,$9) RETURNING id,sku,size,color,price_minor::text,stock_quantity,price_review_status,price_source_url,price_notes,is_active",[id,sku,size||null,color||null,Math.round(price*100),stock,review,source||null,notes||null]);
  return NextResponse.json({ok:true,variant:saved[0]});
 }catch(error){return NextResponse.json({error:error instanceof Error?error.message:"Unable to create variant."},{status:400});}
}