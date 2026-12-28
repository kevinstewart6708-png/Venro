import {NextRequest,NextResponse} from "next/server";
import {createSession,sessionCookieName,verifyPassword} from "@/lib/auth";
import {query} from "@/lib/db";
export const runtime="nodejs";
export async function POST(request:NextRequest){
 const {email,password}=await request.json().catch(()=>({}));
 if(typeof email!=="string"||typeof password!=="string"||email.length>320||password.length>256)return NextResponse.json({error:"Invalid email or password."},{status:401});
 try{
  const rows=await query<{email:string;password_hash:string}>(`SELECT email,password_hash FROM public.store_admin_users WHERE email=$1 AND is_active=true LIMIT 1`,[email.trim().toLowerCase()]);
  const admin=rows[0];
  if(!admin||!verifyPassword(password,admin.password_hash))return NextResponse.json({error:"Invalid email or password."},{status:401});
  const response=NextResponse.json({ok:true});
  response.cookies.set(sessionCookieName,createSession(admin.email),{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/",maxAge:8*60*60});
  return response;
 }catch{return NextResponse.json({error:"Admin sign-in is temporarily unavailable."},{status:503});}
}
export async function DELETE(){const response=NextResponse.json({ok:true});response.cookies.set(sessionCookieName,"",{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/",maxAge:0});return response;}
