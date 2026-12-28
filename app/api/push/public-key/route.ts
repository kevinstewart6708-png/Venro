import {NextResponse} from "next/server";
export const runtime="nodejs";
export async function GET(){
 const key=process.env.VAPID_PUBLIC_KEY;
 if(!key)return NextResponse.json({error:"Push notifications are not configured yet."},{status:503});
 return NextResponse.json({publicKey:key},{headers:{"Cache-Control":"public, max-age=3600"}});
}
