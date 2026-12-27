import Link from "next/link";
import {query} from "@/lib/db";
import AdminInventoryTable from "@/components/admin-inventory-table";
type Item={id:string;name:string;sku:string;size:string|null;color:string|null;stock_quantity:number;status:string};
export const dynamic="force-dynamic";
export default async function Inventory(){const items=await query<Item>(`SELECT v.id,p.name,v.sku,v.size,v.color,v.stock_quantity,p.status FROM product_variants v JOIN products p ON p.id=v.product_id ORDER BY v.stock_quantity ASC,p.name LIMIT 300`);return <main className="shell section"><Link href="/admin" className="eyebrow">← CONTROL ROOM</Link><h1 className="serif" style={{fontSize:72,fontWeight:400}}>Inventory.</h1><p className="muted">{items.length} variants · Update physical stock counts. Unverified products remain hidden from the storefront.</p>{items.length?<AdminInventoryTable items={items}/>:<div className="empty-catalogue">No inventory records yet.</div>}</main>}
