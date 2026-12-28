import {NextRequest,NextResponse} from "next/server";
import {auth} from "@/lib/auth/server";
import {query} from "@/lib/db";
export const runtime="nodejs";
async function getSignedInUser(){
  try{const {data,error}=await auth.getSession();if(error||!data?.user?.email)return null;return data.user;}catch{return null;}
}
export async function GET(){
  const user=await getSignedInUser();
  if(!user)return NextResponse.json({error:"Sign in to sync saved products."},{status:401});
  const profiles=await query<{id:string}>("SELECT id FROM customer_profiles WHERE lower(email)=lower($1) LIMIT 1",[user.email]);
  if(!profiles.length)return NextResponse.json({authenticated:true,items:[]});
  const items=await query<{slug:string;name:string;category:string|null;image_url:string|null;price_minor:string|null;currency:string}>(
    `SELECT p.slug,p.name,c.name AS category,im.secure_url AS image_url,v.price_minor::text,v.currency::text
     FROM customer_saved_products s JOIN products p ON p.id=s.product_id
     LEFT JOIN store_categories c ON c.id=p.category_id
     LEFT JOIN LATERAL(SELECT secure_url FROM product_images WHERE product_id=p.id ORDER BY is_primary DESC,sort_order LIMIT 1) im ON true
     LEFT JOIN LATERAL(SELECT price_minor,currency FROM product_variants WHERE product_id=p.id AND is_active AND price_review_status='verified' ORDER BY created_at LIMIT 1) v ON true
     WHERE s.customer_id=$1 AND p.status='active' ORDER BY s.created_at DESC`,
    [profiles[0].id]
  );
  return NextResponse.json({authenticated:true,items});
}
export async function POST(request:NextRequest){
  const user=await getSignedInUser();if(!user)return NextResponse.json({error:"Sign in to save products to your account."},{status:401});
  const body=await request.json().catch(()=>({}));const slug=typeof body.slug==="string"?body.slug.trim().slice(0,180):"";
  if(!slug)return NextResponse.json({error:"Choose a valid product."},{status:400});
  const name=(typeof user.name==="string"?user.name.trim():"VÉNRO member").split(/\s+/);
  const profiles=await query<{id:string}>(
    `INSERT INTO customer_profiles(email,auth_user_id,first_name,last_name) VALUES($1,$2,$3,$4)
     ON CONFLICT (lower(email)) DO UPDATE SET auth_user_id=COALESCE(EXCLUDED.auth_user_id,customer_profiles.auth_user_id),updated_at=now()
     RETURNING id`,
    [user.email,user.id??null,name[0]||"VÉNRO",name.slice(1).join(" ")]
  );
  const inserted=await query<{product_id:string}>(
    `INSERT INTO customer_saved_products(customer_id,product_id)
     SELECT $1,p.id FROM products p WHERE p.slug=$2 AND p.status='active'
     ON CONFLICT(customer_id,product_id) DO NOTHING RETURNING product_id`,
    [profiles[0].id,slug]
  );
  if(!inserted.length){
    const product=await query<{id:string}>("SELECT id FROM products WHERE slug=$1 AND status='active' LIMIT 1",[slug]);
    if(!product.length)return NextResponse.json({error:"That product is no longer available."},{status:404});
  }
  return NextResponse.json({ok:true},{status:201});
}
export async function DELETE(request:NextRequest){
  const user=await getSignedInUser();if(!user)return NextResponse.json({error:"Sign in to update your saved products."},{status:401});
  const body=await request.json().catch(()=>({}));const slug=typeof body.slug==="string"?body.slug.trim().slice(0,180):"";
  if(!slug)return NextResponse.json({error:"Choose a valid product."},{status:400});
  await query(`DELETE FROM customer_saved_products s USING customer_profiles c,products p
    WHERE s.customer_id=c.id AND s.product_id=p.id AND lower(c.email)=lower($1) AND p.slug=$2`,[user.email,slug]);
  return NextResponse.json({ok:true});
}
