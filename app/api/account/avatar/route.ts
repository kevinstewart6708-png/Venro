import {NextRequest,NextResponse} from "next/server";
import {createHash} from "node:crypto";
import {v2 as cloudinary} from "cloudinary";
import {auth} from "@/lib/auth/server";
import {query} from "@/lib/db";
export const runtime="nodejs";
function validImage(buffer:Buffer,type:string){if(type==="image/jpeg")return buffer.length>3&&buffer[0]===255&&buffer[1]===216&&buffer[2]===255;if(type==="image/png")return buffer.length>=8&&buffer.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));if(type==="image/webp")return buffer.length>=12&&buffer.toString("ascii",0,4)==="RIFF"&&buffer.toString("ascii",8,12)==="WEBP";if(type==="image/avif")return buffer.length>=12&&buffer.toString("ascii",4,8)==="ftyp"&&["avif","avis"].includes(buffer.toString("ascii",8,12));return false;}
export async function POST(request:NextRequest){
 const {data,error}=await auth.getSession();const user=data?.user;
 if(error||!user?.email)return NextResponse.json({error:"Sign in to upload a profile picture."},{status:401});
 const form=await request.formData();const file=form.get("file");
 if(!(file instanceof File)||!file.size)return NextResponse.json({error:"Choose an image first."},{status:400});
 if(file.size>5*1024*1024)return NextResponse.json({error:"Profile pictures must be 5 MB or smaller."},{status:413});
 if(!["image/jpeg","image/png","image/webp","image/avif"].includes(file.type))return NextResponse.json({error:"Use a JPG, PNG, WebP or AVIF image."},{status:415});
 const buffer=Buffer.from(await file.arrayBuffer());if(!validImage(buffer,file.type))return NextResponse.json({error:"The uploaded file is not a valid image."},{status:415});
 const cloudName=process.env.CLOUDINARY_CLOUD_NAME??process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;const apiKey=process.env.CLOUDINARY_API_KEY;const apiSecret=process.env.CLOUDINARY_API_SECRET;
 if(!cloudName||!apiKey||!apiSecret)return NextResponse.json({error:"Profile image storage is not configured yet."},{status:503});
 cloudinary.config({cloud_name:cloudName,api_key:apiKey,api_secret:apiSecret,secure:true});
 try{
  const publicId="member-"+createHash("sha256").update(user.email.toLowerCase()).digest("hex").slice(0,32);
  const uploaded=await cloudinary.uploader.upload("data:"+file.type+";base64,"+buffer.toString("base64"),{resource_type:"image",folder:"venro/profiles",public_id:publicId,overwrite:true,transformation:[{width:640,height:640,crop:"fill",gravity:"face",quality:"auto",fetch_format:"auto"}]});
  await query(`INSERT INTO customer_profiles(email,auth_user_id,first_name,last_name,avatar_url) VALUES($1,$2,$3,'',$4) ON CONFLICT (lower(email)) DO UPDATE SET auth_user_id=COALESCE(EXCLUDED.auth_user_id,customer_profiles.auth_user_id),avatar_url=EXCLUDED.avatar_url,updated_at=now()`,[user.email,user.id??null,(user.name??"VÉNRO member").trim().split(/\s+/)[0],uploaded.secure_url]);
  return NextResponse.json({ok:true,avatarUrl:uploaded.secure_url});
 }catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Profile image upload failed."},{status:503});}
}
