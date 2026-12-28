import {NextRequest,NextResponse} from "next/server";
import {randomBytes,scryptSync,timingSafeEqual} from "node:crypto";
import {withTransaction} from "@/lib/db";
export const runtime="nodejs";
export async function GET(){try{const rows=await withTransaction(async client=>{const r=await client.query("SELECT count(*)::int AS count FROM public.store_admin_users");return r.rows;});if(Number(rows[0]?.count)>0)return NextResponse.json({available:false},{status:410});return NextResponse.json({available:true});}catch{return NextResponse.json({error:"Admin setup is temporarily unavailable."},{status:503});}}
export async function POST(request:NextRequest){
 const setupSecret=process.env.ADMIN_SETUP_TOKEN;
 if(!setupSecret||setupSecret.length<32)return NextResponse.json({error:"One-time setup is not configured."},{status:503});
 const body=await request.json().catch(()=>null);
 const {setupKey,email,password}=body??{};
 if(typeof setupKey!=="string"||typeof email!=="string"||typeof password!=="string")return NextResponse.json({error:"Complete all fields."},{status:400});
 const supplied=Buffer.from(setupKey);const expected=Buffer.from(setupSecret);
 if(supplied.length!==expected.length||!timingSafeEqual(supplied,expected))return NextResponse.json({error:"Invalid one-time setup key."},{status:403});
 const normalized=email.trim().toLowerCase();
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized))return NextResponse.json({error:"Enter a valid email address."},{status:400});
 if(password.length<12||password.length>256)return NextResponse.json({error:"Password must be between 12 and 256 characters."},{status:400});
 const salt=randomBytes(16).toString("hex");const hash=scryptSync(password,salt,64).toString("hex");const encoded=`scrypt$${salt}$${hash}`;
 try{
  await withTransaction(async client=>{
   await client.query("SELECT pg_advisory_xact_lock(hashtext('venro-initial-admin-setup'))");
   const existing=await client.query("SELECT id FROM public.store_admin_users LIMIT 1");
   if(existing.rowCount)return;
   await client.query("INSERT INTO public.store_admin_users(email,password_hash) VALUES($1,$2)",[normalized,encoded]);
  });
  const check=await withTransaction(async client=>client.query("SELECT id FROM public.store_admin_users WHERE email=$1 AND password_hash=$2",[normalized,encoded]));
  if(!check.rowCount)return NextResponse.json({error:"Initial admin setup has already been completed. Sign in instead."},{status:409});
  return NextResponse.json({ok:true},{status:201});
 }catch{return NextResponse.json({error:"Could not create the admin account. Confirm the database migration is applied, then try again."},{status:503});}
}
