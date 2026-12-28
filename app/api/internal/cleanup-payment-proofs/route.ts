import {NextRequest,NextResponse} from "next/server";
import {timingSafeEqual} from "node:crypto";
import {v2 as cloudinary} from "cloudinary";
import {query} from "@/lib/db";
export const runtime="nodejs";
export async function POST(request:NextRequest){
 const secret=process.env.CLEANUP_CRON_SECRET;const header=request.headers.get("authorization")??"";const supplied=header.startsWith("Bearer ")?header.slice(7):"";
 if(!secret||supplied.length!==secret.length||!timingSafeEqual(Buffer.from(supplied),Buffer.from(secret)))return NextResponse.json({error:"Unauthorized."},{status:401});
 const cloudName=process.env.CLOUDINARY_CLOUD_NAME??process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;const apiKey=process.env.CLOUDINARY_API_KEY;const apiSecret=process.env.CLOUDINARY_API_SECRET;
 if(!cloudName||!apiKey||!apiSecret)return NextResponse.json({error:"Cloudinary is not configured."},{status:503});
 cloudinary.config({cloud_name:cloudName,api_key:apiKey,api_secret:apiSecret,secure:true});
 const due=await query<{id:string;proof_public_id:string}>(`SELECT id,proof_public_id FROM order_payments WHERE proof_public_id IS NOT NULL AND proof_deleted_at IS NULL AND proof_delete_after<=now() AND status IN ('successful','refunded') ORDER BY proof_delete_after ASC LIMIT 100`);
 const results:{id:string;status:string}[]=[];
 for(const item of due){try{const deleted=await cloudinary.uploader.destroy(item.proof_public_id,{resource_type:"image",invalidate:true});if(deleted.result==="ok"||deleted.result==="not found"){await query("UPDATE order_payments SET proof_deleted_at=now(),proof_url=NULL WHERE id=$1 AND proof_public_id=$2 AND proof_delete_after<=now() AND status IN ('successful','refunded')",[item.id,item.proof_public_id]);results.push({id:item.id,status:deleted.result==="ok"?"deleted":"already absent"});}else results.push({id:item.id,status:"retry: "+String(deleted.result)});}catch(e){results.push({id:item.id,status:"retry: "+(e instanceof Error?e.message:"Cloudinary deletion failed")});}}
 return NextResponse.json({ok:true,checked:due.length,deleted:results.filter(x=>x.status==="deleted"||x.status==="already absent").length,results});
}
