import {NextRequest,NextResponse} from "next/server";
import {isAdmin} from "@/lib/auth";
import {query} from "@/lib/db";
export const runtime="nodejs";
export async function PATCH(request:NextRequest,{params}:{params:Promise<{id:string}>}){if(!await isAdmin())return NextResponse.json({error:"Unauthorized."},{status:401});const {id}=await params;const body=await request.json().catch(()=>({}));const stock=Number(body.stockQuantity);if(!/^[0-9a-f-]{36}$/i.test(id)||!Number.isInteger(stock)||stock<0)return NextResponse.json({error:"Enter a valid stock quantity."},{status:400});const rows=await query("UPDATE product_variants SET stock_quantity=$1 WHERE id=$2 RETURNING id",[stock,id]);if(!rows.length)return NextResponse.json({error:"Variant not found."},{status:404});return NextResponse.json({ok:true});}
