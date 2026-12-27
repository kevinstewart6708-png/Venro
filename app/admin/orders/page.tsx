import Link from "next/link";
import {query} from "@/lib/db";
import AdminOrdersTable from "@/components/admin-orders-table";
type Order={id:string;order_number:string;email:string;status:string;currency:string;total_minor:string;created_at:string};
export const dynamic="force-dynamic";
export default async function Orders(){const orders=await query<Order>("SELECT id,order_number,email,status,currency::text,total_minor::text,created_at FROM store_orders ORDER BY created_at DESC LIMIT 200");return <main className="shell section"><Link href="/admin" className="eyebrow">← CONTROL ROOM</Link><h1 className="serif" style={{fontSize:72,fontWeight:400}}>Orders.</h1><p className="muted">{orders.length} recent orders · Development database · Changes update order status only.</p>{orders.length?<AdminOrdersTable orders={orders}/>:<div className="empty-catalogue">No orders have been placed yet.</div>}</main>}
