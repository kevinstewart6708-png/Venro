import {NextRequest,NextResponse} from "next/server";
import {query} from "@/lib/db";
export const runtime="nodejs";
export async function GET(request:NextRequest){
  const token=request.nextUrl.searchParams.get("token")??"";
  if(!/^[A-Za-z0-9_-]{40,80}$/.test(token))return NextResponse.redirect(new URL("/shop?restock=invalid-link",request.url));
  const updated=await query<{id:string}>(
    "UPDATE back_in_stock_alerts SET status='cancelled',cancelled_at=now(),updated_at=now() WHERE unsubscribe_token=$1 AND status<>'cancelled' RETURNING id",
    [token]
  );
  return NextResponse.redirect(new URL(updated.length?"/shop?restock=unsubscribed":"/shop?restock=invalid-link",request.url));
}
