import Link from "next/link";
import {query} from "@/lib/db";
import AdminNewProduct from "@/components/admin-new-product";
export const dynamic="force-dynamic";
export default async function NewProduct(){const categories=await query<{id:string;name:string}>(`SELECT id,name FROM store_categories WHERE is_active ORDER BY sort_order,name`);return <main className="shell section"><Link href="/admin/products" className="eyebrow">← PRODUCTS</Link><h1 className="serif" style={{fontSize:72,fontWeight:400}}>New product.</h1><p className="muted">Create a draft. Product identity, price research, imagery and stock can be completed before publishing.</p><AdminNewProduct categories={categories}/></main>}
