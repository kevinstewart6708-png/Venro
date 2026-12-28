import {NextRequest,NextResponse} from "next/server";
import {auth} from "@/lib/auth/server";
import {query} from "@/lib/db";
export const runtime="nodejs";
export async function POST(request:NextRequest){
 const {data,error}=await auth.getSession();
 if(error||!data?.user?.email)return NextResponse.json({error:"Sign in to update your profile."},{status:401});
 const body=await request.json().catch(()=>({}));
 const name=typeof body.name==="string"?body.name.trim().replace(/\s+/g," "):"";
 const phone=typeof body.phone==="string"?body.phone.trim().slice(0,40):"";
 if(name.length<2||name.length>100)return NextResponse.json({error:"Enter a name between 2 and 100 characters."},{status:400});
 const parts=name.split(" ");const firstName=parts.shift()??name;const lastName=parts.join(" ");
 await query(`INSERT INTO customer_profiles(email,auth_user_id,first_name,last_name,phone) VALUES($1,$2,$3,$4,$5) ON CONFLICT (lower(email)) DO UPDATE SET auth_user_id=COALESCE(EXCLUDED.auth_user_id,customer_profiles.auth_user_id),first_name=EXCLUDED.first_name,last_name=EXCLUDED.last_name,phone=EXCLUDED.phone,updated_at=now()`,[data.user.email,data.user.id??null,firstName,lastName,phone||null]);
 return NextResponse.json({ok:true,name,phone});
}
