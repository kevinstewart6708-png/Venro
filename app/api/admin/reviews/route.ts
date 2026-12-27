import {NextRequest,NextResponse} from "next/server";
import {isAdmin} from "@/lib/auth";
import {query} from "@/lib/db";
export const runtime="nodejs";
export async function POST(request:NextRequest){if(!await isAdmin())return NextResponse.json({error:"Unauthorized."},{status:401});const form=await request.formData();const id=String(form.get("id")??"");const status=String(form.get("status")??"");if(!/^[0-9a-f-]{36}$/i.test(id)||!["approved","rejected"].includes(status))return NextResponse.json({error:"Invalid moderation request."},{status:400});const rows=await query("UPDATE store_reviews SET status=$1 WHERE id=$2 RETURNING id",[status,id]);if(!rows.length)return NextResponse.json({error:"Review not found."},{status:404});return NextResponse.redirect(new URL("/admin/reviews",request.url),303);}
