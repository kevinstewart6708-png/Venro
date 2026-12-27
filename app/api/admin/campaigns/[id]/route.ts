import {NextRequest,NextResponse} from "next/server";
import {isAdmin} from "@/lib/auth";
import {query} from "@/lib/db";
export const runtime="nodejs";
export async function PATCH(request:NextRequest,{params}:{params:Promise<{id:string}>}){if(!await isAdmin())return NextResponse.json({error:"Unauthorized."},{status:401});const {id}=await params;const {status}=await request.json().catch(()=>({}));if(!/^[0-9a-f-]{36}$/i.test(id)||!["draft","published","archived"].includes(status))return NextResponse.json({error:"Invalid campaign update."},{status:400});const rows=await query("UPDATE store_campaigns SET status=$1,updated_at=now() WHERE id=$2 RETURNING id",[status,id]);if(!rows.length)return NextResponse.json({error:"Campaign not found."},{status:404});return NextResponse.json({ok:true});}
