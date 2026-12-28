import {NextRequest,NextResponse} from "next/server";
import {v2 as cloudinary} from "cloudinary";
import {isAdmin} from "@/lib/auth";
import {query,withTransaction} from "@/lib/db";
export const runtime="nodejs";
function configure(){
 const cloudName=process.env.CLOUDINARY_CLOUD_NAME??process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
 const apiKey=process.env.CLOUDINARY_API_KEY;
 const apiSecret=process.env.CLOUDINARY_API_SECRET;
 if(!cloudName||!apiKey||!apiSecret)throw new Error("Cloudinary is not configured on this deployment.");
 cloudinary.config({cloud_name:cloudName,api_key:apiKey,api_secret:apiSecret,secure:true});
}
function hasValidImageSignature(buffer:Buffer,type:string){
 if(type==="image/jpeg")return buffer.length>=3&&buffer[0]===0xff&&buffer[1]===0xd8&&buffer[2]===0xff;
 if(type==="image/png")return buffer.length>=8&&buffer.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
 if(type==="image/webp")return buffer.length>=12&&buffer.toString("ascii",0,4)==="RIFF"&&buffer.toString("ascii",8,12)==="WEBP";
 if(type==="image/avif")return buffer.length>=12&&buffer.toString("ascii",4,8)==="ftyp"&&(buffer.toString("ascii",8,12)==="avif"||buffer.toString("ascii",8,12)==="avis");
 return false;
}
export async function POST(request:NextRequest,{params}:{params:Promise<{id:string}>}){
 if(!await isAdmin())return NextResponse.json({error:"Unauthorized."},{status:401});
 const {id}=await params;
 if(!/^[0-9a-f-]{36}$/i.test(id))return NextResponse.json({error:"Invalid product id."},{status:400});
 const form=await request.formData();
 const file=form.get("file");
 if(!(file instanceof File)||!file.size)return NextResponse.json({error:"Choose an image to upload."},{status:400});
 if(file.size>10*1024*1024)return NextResponse.json({error:"Images must be 10 MB or smaller."},{status:413});
 const supported=["image/jpeg","image/png","image/webp","image/avif"];
 if(!supported.includes(file.type))return NextResponse.json({error:"Use a JPG, PNG, WebP or AVIF image."},{status:415});
 const buffer=Buffer.from(await file.arrayBuffer());
 if(!hasValidImageSignature(buffer,file.type))return NextResponse.json({error:"The file content does not match its image format."},{status:415});
 const product=await query<{name:string;slug:string}>("SELECT name,slug FROM products WHERE id=$1",[id]);
 if(!product.length)return NextResponse.json({error:"Product not found."},{status:404});
 let uploaded:{public_id:string;secure_url:string};
 try{
  configure();
  const data="data:"+file.type+";base64,"+buffer.toString("base64");
  uploaded=await cloudinary.uploader.upload(data,{resource_type:"image",folder:"venro/products",public_id:product[0].slug+"-"+Date.now().toString(36),overwrite:false,unique_filename:false,filename_override:file.name,context:{product_slug:product[0].slug,product_name:product[0].name}});
 }catch(error){
  return NextResponse.json({error:error instanceof Error?error.message:"Image upload failed."},{status:503});
 }
 try{
  const saved=await withTransaction(async client=>{
   const locked=await client.query<{name:string}>("SELECT name FROM products WHERE id=$1 FOR UPDATE",[id]);
   if(!locked.rows.length)throw new Error("Product no longer exists. The uploaded image will be cleaned up.");
   const order=await client.query<{next_order:number;image_count:number}>( "SELECT COALESCE(MAX(sort_order),-1)+1 AS next_order,COUNT(*)::int AS image_count FROM product_images WHERE product_id=$1",[id]);
   const sortOrder=order.rows[0]?.next_order??0;
   const primary=(order.rows[0]?.image_count??0)===0;
   const inserted=await client.query("INSERT INTO product_images(product_id,cloudinary_public_id,secure_url,alt_text,sort_order,is_primary) VALUES($1,$2,$3,$4,$5,$6) RETURNING id",[id,uploaded.public_id,uploaded.secure_url,product[0].name+" — VÉNRO product image",sortOrder,primary]);
   return {id:inserted.rows[0].id,sortOrder,isPrimary:primary};
  });
  return NextResponse.json({ok:true,id:saved.id,publicId:uploaded.public_id,url:uploaded.secure_url,isPrimary:saved.isPrimary,sortOrder:saved.sortOrder});
 }catch(error){
  await cloudinary.uploader.destroy(uploaded.public_id,{resource_type:"image",invalidate:true}).catch(()=>null);
  return NextResponse.json({error:error instanceof Error?error.message:"Unable to attach image to product."},{status:400});
 }
}
export async function PATCH(request:NextRequest,{params}:{params:Promise<{id:string}>}){
 if(!await isAdmin())return NextResponse.json({error:"Unauthorized."},{status:401});
 const {id}=await params;
 const body=await request.json().catch(()=>({}));
 const imageId=body.imageId;
 if(!/^[0-9a-f-]{36}$/i.test(id)||typeof imageId!=="string"||!/^[0-9a-f-]{36}$/i.test(imageId))return NextResponse.json({error:"Invalid image selection."},{status:400});
 try{
  await withTransaction(async client=>{
   const image=await client.query("SELECT id FROM product_images WHERE id=$1 AND product_id=$2 FOR UPDATE",[imageId,id]);
   if(!image.rows.length)throw new Error("Image not found for this product.");
   await client.query("UPDATE product_images SET is_primary=false WHERE product_id=$1",[id]);
   await client.query("UPDATE product_images SET is_primary=true WHERE id=$1 AND product_id=$2",[imageId,id]);
  });
  return NextResponse.json({ok:true});
 }catch(error){
  return NextResponse.json({error:error instanceof Error?error.message:"Unable to change primary image."},{status:400});
 }
}