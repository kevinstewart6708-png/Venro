import {NextRequest,NextResponse} from "next/server";
import {isAdmin} from "@/lib/auth";
import {query} from "@/lib/db";
export const runtime="nodejs";
export async function PATCH(request:NextRequest,{params}:{params:Promise<{id:string}>}){if(!await isAdmin())return NextResponse.json({error:"Unauthorized."},{status:401});const {id}=await params;const {isActive}=await request.json().catch(()=>({}));if(!/^[0-9a-f-]{36}$/i.test(id)||typeof isActive!=="boolean")return NextResponse.json({error:"Invalid delivery zone update."},{status:400});const rows=await query("UPDATE store_shipping_zones SET is_active=$1,updated_at=now() WHERE id=$2 RETURNING id",[isActive,id]);if(!rows.length)return NextResponse.json({error:"Delivery zone not found."},{status:404});return NextResponse.json({ok:true});}
