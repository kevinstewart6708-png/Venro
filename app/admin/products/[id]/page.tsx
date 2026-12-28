import Link from "next/link";
import {notFound} from "next/navigation";
import {query} from "@/lib/db";
import AdminProductEditor from "@/components/admin-product-editor";
import AdminProductMedia from "@/components/admin-product-media";
import AdminVariants from "@/components/admin-variants";
type Product={id:string;name:string;slug:string;description:string|null;material_details:string|null;fit_notes:string|null;size_guide:string|null;care_instructions:string|null;origin_details:string|null;status:string;identity_verified:boolean};
type Variant={id:string;sku:string;size:string|null;color:string|null;price_minor:string;stock_quantity:number;price_review_status:string;price_source_url:string|null;price_notes:string|null;is_active:boolean};
type Media={id:string;secure_url:string;alt_text:string|null;is_primary:boolean;sort_order:number};
export const dynamic="force-dynamic";
export default async function EditProduct({params}:{params:Promise<{id:string}>}){const {id}=await params;const products=await query<Product>("SELECT id,name,slug,description,material_details,fit_notes,size_guide,care_instructions,origin_details,status,identity_verified FROM products WHERE id=$1",[id]);if(!products.length)notFound();const variants=await query<Variant>("SELECT id,sku,size,color,price_minor::text,stock_quantity,price_review_status,price_source_url,price_notes,is_active FROM product_variants WHERE product_id=$1 ORDER BY created_at",[id]);if(!variants.length)notFound();const images=await query<Media>("SELECT id,secure_url,alt_text,is_primary,sort_order FROM product_images WHERE product_id=$1 ORDER BY is_primary DESC,sort_order",[id]);return <main className="shell section"><Link href="/admin/products" className="eyebrow">← PRODUCTS</Link><h1 className="serif" style={{fontSize:72,fontWeight:400}}>Edit product.</h1><p className="muted">{products[0].slug} / {variants[0].sku}</p><AdminProductEditor product={products[0]} variant={variants[0]}/><AdminVariants productId={id} variants={variants}/><AdminProductMedia productId={id} images={images}/></main>}
