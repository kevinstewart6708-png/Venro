import {NextRequest,NextResponse} from "next/server";
import {settlePaystackReference} from "@/lib/payments";
export const runtime="nodejs";
export async function GET(request:NextRequest){const reference=request.nextUrl.searchParams.get("reference");if(!reference||reference.length>200)return NextResponse.json({error:"Missing payment reference."},{status:400});try{const result=await settlePaystackReference(reference,request.cookies.get("venro_cart")?.value);return NextResponse.json({ok:true,...result});}catch(error){return NextResponse.json({error:error instanceof Error?error.message:"Payment verification failed."},{status:400});}}
