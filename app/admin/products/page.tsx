import Link from "next/link";
import {query} from "@/lib/db";
import AdminProductTable from "@/components/admin-product-table";
import AdminPagination from "@/components/admin-pagination";
type Row={id:string;name:string;slug:string;status:string;identity_verified:boolean;price_review_status:string|null;price_source_url:string|null;category:string|null;sku:string|null;image_url:string|null;price_minor:string|null;stock_quantity:number|null;variant_count:number;verified_variant_count:number;benchmarked_variant_count:number};
export const dynamic="force-dynamic";
export default async function Products({searchParams}:{searchParams:Promise<{page?:string}>}){
 const params=await searchParams;const page=Math.max(1,Math.min(10000,Number.parseInt(params.page||"1",10)||1));const pageSize=24;
 let rows:Row[]=[];let total=0;let safePage=1;let totalPages=1;let failed=false;
 try{
  const count=await query<{total:string}>("SELECT count(*)::text total FROM products");
  total=Number(count[0]?.total??0);totalPages=Math.max(1,Math.ceil(total/pageSize));safePage=Math.min(page,totalPages);
  rows=await query<Row>(\`SELECT p.id,p.name,p.slug,p.status,p.identity_verified,c.name category,v.sku,v.price_review_status,v.price_source_url,im.secure_url image_url,v.price_minor::text,v.stock_quantity,COALESCE(vs.variant_count,0)::int variant_count,COALESCE(vs.verified_variant_count,0)::int verified_variant_count,COALESCE(vs.benchmarked_variant_count,0)::int benchmarked_variant_count
   FROM products p LEFT JOIN store_categories c ON c.id=p.category_id
   LEFT JOIN LATERAL(SELECT sku,price_minor,stock_quantity,price_review_status,price_source_url FROM product_variants WHERE product_id=p.id ORDER BY created_at LIMIT 1) v ON true
   LEFT JOIN LATERAL(SELECT count(*)::int variant_count,count(*) FILTER(WHERE price_review_status='verified' AND price_source_url IS NOT NULL)::int verified_variant_count,count(*) FILTER(WHERE price_review_status='researching' AND price_minor>0 AND price_source_url IS NOT NULL)::int benchmarked_variant_count FROM product_variants WHERE product_id=p.id) vs ON true
   LEFT JOIN LATERAL(SELECT secure_url FROM product_images WHERE product_id=p.id ORDER BY is_primary DESC,sort_order LIMIT 1) im ON true
   ORDER BY p.created_at,p.name LIMIT $1 OFFSET $2\`,[pageSize,(safePage-1)*pageSize]);
 }catch{failed=true;}
 return <main style={{minHeight:"100vh",background:"#090b09",color:"#f0f0eb",padding:"32px clamp(16px,4vw,64px)"}}>
  <header style={{display:"flex",justifyContent:"space-between",borderBottom:"1px solid #303630",paddingBottom:22}}><Link href="/admin" style={{color:"#c7ff36",fontSize:11,letterSpacing:".16em"}}>← CONTROL ROOM</Link><Link href="/" style={{letterSpacing:".2em",fontWeight:800}}>VÉNRO</Link></header>
  <section style={{padding:"46px 0 26px"}}><Link href="/admin/products/new" className="cta">CREATE DRAFT PRODUCT ↗</Link><div style={{color:"#c7ff36",fontSize:10,letterSpacing:".22em"}}>CATALOGUE</div><h1 style={{fontFamily:"var(--font-display)",fontSize:"clamp(48px,7vw,82px)",fontWeight:400,margin:"12px 0"}}>Products.</h1><p style={{color:"#929590",maxWidth:660,lineHeight:1.8,fontSize:13}}>Review every product and its individual variants, pricing evidence, identity checks and stock. A market comparator is not a supplier cost or authenticity certificate. Keep products unpublished until identity and each variant’s price have been verified.</p><p style={{color:"#929590",fontSize:11}}>{total} products · {pageSize} per page</p></section>
  {failed?<p role="alert">Catalogue query failed. Check the database connection.</p>:<><AdminProductTable rows={rows}/><AdminPagination basePath="/admin/products" page={safePage} totalPages={totalPages}/></>}
 </main>;
}
