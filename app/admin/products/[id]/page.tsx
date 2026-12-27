import Link from "next/link";
import {notFound} from "next/navigation";
import {query} from "@/lib/db";
import AdminProductEditor from "@/components/admin-product-editor";
type Product={id:string;name:string;slug:string;description:string|null;status:string;identity_verified:boolean};
type Variant={id:string;sku:string;price_minor:string;stock_quantity:number;price_review_status:string;price_source_url:string|null;price_notes:string|null};
export const dynamic="force-dynamic";
export default async function EditProduct({params}:{params:Promise<{id:string}>}){const {id}=await params;const products=await query<Product>("SELECT id,name,slug,description,status,identity_verified FROM products WHERE id=$1",[id]);if(!products.length)notFound();const variants=await query<Variant>("SELECT id,sku,price_minor::text,stock_quantity,price_review_status,price_source_url,price_notes FROM product_variants WHERE product_id=$1 ORDER BY created_at LIMIT 1",[id]);if(!variants.length)notFound();return <main className="shell section"><Link href="/admin/products" className="eyebrow">← PRODUCTS</Link><h1 className="serif" style={{fontSize:72,fontWeight:400}}>Edit product.</h1><p className="muted">{products[0].slug} / {variants[0].sku}</p><AdminProductEditor product={products[0]} variant={variants[0]}/></main>}
