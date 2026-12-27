import {NextResponse} from "next/server";
import {databaseConfigured,query} from "@/lib/db";
export const runtime="nodejs";
export async function GET(){let database="not_configured";if(databaseConfigured()){try{await query("select 1");database="connected";}catch{database="unavailable";}}return NextResponse.json({status:database==="connected"?"ok":"degraded",database,service:"venro-storefront"},{status:database==="connected"?200:503});}
