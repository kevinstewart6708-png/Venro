import {notFound,redirect} from "next/navigation";
import {auth} from "@/lib/auth/server";
import {isAdmin} from "@/lib/auth";
import {query} from "@/lib/db";
import OrderReceipt from "@/components/order-receipt";
export const dynamic="force-dynamic";
type Order={id:string;order_number:string;email:string;status:string;currency:string;subtotal_minor:string;shipping_minor:string;discount_minor:string;tax_minor:string;total_minor:string;shipping_address:{firstName?:string;lastName?:string;phone?:string;address?:string;city?:string;state?:string;country?:string};created_at:string};
type Item={product_name:string;sku:string;size:string|null;color:string|null;quantity:number;unit_price_minor:string;line_total_minor:string};
type Payment={status:string;provider:string;provider_reference:string|null;paid_at:string|null};
export default async function PaymentReceipt({params}:{params:Promise<{id:string}>}){const {id}=await params;const admin=await isAdmin();const {data}=await auth.getSession();if(!admin&&!data?.user?.email)redirect("/account");const orders=await query<Order>("SELECT id,order_number,email,status,currency::text,subtotal_minor::text,shipping_minor::text,discount_minor::text,tax_minor::text,total_minor::text,shipping_address,created_at FROM store_orders WHERE id=$1",[id]);if(!orders.length||(!admin&&orders[0].email.toLowerCase()!==data!.user!.email!.toLowerCase()))notFound();const payments=await query<Payment>("SELECT status,provider,provider_reference,paid_at FROM order_payments WHERE order_id=$1 AND status IN ('successful','refunded') ORDER BY paid_at DESC NULLS LAST,created_at DESC LIMIT 1",[id]);if(!payments.length)notFound();const items=await query<Item>("SELECT product_name,sku,size,color,quantity,unit_price_minor::text,line_total_minor::text FROM store_order_items WHERE order_id=$1 ORDER BY product_name",[id]);return <OrderReceipt order={orders[0]} items={items} payment={payments[0]} kind="payment"/>}
