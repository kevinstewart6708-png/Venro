import {NextRequest} from "next/server";
import {auth} from "@/lib/auth/server";
export const runtime="nodejs";
export const GET=(request:NextRequest)=>auth.handler().GET(request);
export const POST=(request:NextRequest)=>auth.handler().POST(request);
export const PUT=(request:NextRequest)=>auth.handler().PUT(request);
export const PATCH=(request:NextRequest)=>auth.handler().PATCH(request);
export const DELETE=(request:NextRequest)=>auth.handler().DELETE(request);
