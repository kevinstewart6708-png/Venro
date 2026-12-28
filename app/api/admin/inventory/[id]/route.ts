import {NextRequest,NextResponse} from "next/server";
import {isAdmin} from "@/lib/auth";
import {query} from "@/lib/db";
import {sendBackInStockAlerts} from "@/lib/restock-notifications";
export const runtime="nodejs";

type CurrentVariant={
  stock_quantity:number;
  is_active:boolean;
  price_review_status:string;
  size:string|null;
  color:string|null;
  identity_verified:boolean;
  product_status:string;
  product_name:string;
  product_slug:string;
};

export async function PATCH(request:NextRequest,{params}:{params:Promise<{id:string}>}){
  if(!await isAdmin())return NextResponse.json({error:"Unauthorized."},{status:401});
  const {id}=await params;
  const body=await request.json().catch(()=>({}));
  const stock=Number(body.stockQuantity);
  const expectedStock=Number(body.expectedStockQuantity);
  if(!/^[0-9a-f-]{36}$/i.test(id)||!Number.isInteger(stock)||stock<0||!Number.isInteger(expectedStock)||expectedStock<0){
    return NextResponse.json({error:"Enter a valid stock quantity."},{status:400});
  }
  const current=await query<CurrentVariant>(
    `SELECT v.stock_quantity,v.is_active,v.price_review_status,v.size,v.color,
       p.identity_verified,p.status AS product_status,p.name AS product_name,p.slug AS product_slug
     FROM product_variants v JOIN products p ON p.id=v.product_id
     WHERE v.id=$1 LIMIT 1`,
    [id]
  );
  if(!current.length)return NextResponse.json({error:"Variant not found."},{status:404});
  const before=current[0];
  const rows=await query("UPDATE product_variants SET stock_quantity=$1 WHERE id=$2 AND stock_quantity=$3 RETURNING id",[stock,id,expectedStock]);
  if(!rows.length)return NextResponse.json({error:"Stock changed in another session. Refresh the inventory before retrying."},{status:409});
  let restockResult:{configured:boolean;sent:number;failed:number}|null=null;
  if(before.stock_quantity<=0&&stock>0&&before.is_active&&before.price_review_status==="verified"&&before.identity_verified&&before.product_status==="active"){
    try{
      restockResult=await sendBackInStockAlerts({
        variantId:id,
        productName:before.product_name,
        productSlug:before.product_slug,
        variantLabel:[before.size,before.color].filter(Boolean).join(" / ")||"Standard"
      });
    }catch(error){console.error("VÉNRO inventory restock email dispatch failed",error);}
  }
  return NextResponse.json({
    ok:true,
    restockEmailsSent:restockResult?.sent??0,
    restockEmailConfigured:restockResult?.configured??Boolean(process.env.RESEND_API_KEY&&process.env.RESTOCK_FROM_EMAIL)
  });
}
