import {NextRequest,NextResponse} from "next/server";
import {isAdmin} from "@/lib/auth";
import {query} from "@/lib/db";
export const runtime="nodejs";
const allowed=["pending","confirmed","processing","shipped","delivered","cancelled"];
export async function PATCH(request:NextRequest,{params}:{params:Promise<{id:string}>}){if(!await isAdmin())return NextResponse.json({error:"Unauthorized."},{status:401});const {id}=await params;const {status}=await request.json().catch(()=>({}));if(!/^[0-9a-f-]{36}$/i.test(id)||!allowed.includes(status))return NextResponse.json({error:"Invalid order or status."},{status:400});const current=await query<{status:string}>("SELECT status FROM store_orders WHERE id=$1",[id]);if(!current.length)return NextResponse.json({error:"Order not found."},{status:404});if(["cancelled","refunded"].includes(current[0].status))return NextResponse.json({error:"Cancelled or refunded orders cannot be changed here."},{status:409});await query("UPDATE store_orders SET status=$1,updated_at=now() WHERE id=$2",[status,id]);return NextResponse.json({ok:true});}
