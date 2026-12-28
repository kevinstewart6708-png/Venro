import type {MetadataRoute} from "next";
import {query,databaseConfigured} from "@/lib/db";
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 const base=process.env.NEXT_PUBLIC_SITE_URL??"https://venro.com";const now=new Date();
 const entries:MetadataRoute.Sitemap=[{url:base,lastModified:now,changeFrequency:"weekly",priority:1},{url:base+"/shop",lastModified:now,changeFrequency:"daily",priority:.9},{url:base+"/about",lastModified:now,changeFrequency:"monthly",priority:.6},{url:base+"/contact",lastModified:now,changeFrequency:"monthly",priority:.5},{url:base+"/shipping-returns",lastModified:now,changeFrequency:"monthly",priority:.5}];
 if(databaseConfigured()){
  try{
   const products=await query<{slug:string;updated_at:string}>(`SELECT DISTINCT p.slug,p.updated_at FROM products p JOIN product_variants v ON v.product_id=p.id AND v.is_active AND v.price_review_status='verified' JOIN product_images i ON i.product_id=p.id WHERE p.status='active' AND p.identity_verified=true ORDER BY p.updated_at DESC LIMIT 500`);
   entries.push(...products.map(p=>({url:base+"/product/"+p.slug,lastModified:new Date(p.updated_at),changeFrequency:"weekly" as const,priority:.7})));
   const campaigns=await query<{slug:string;updated_at:string}>(`SELECT slug,updated_at FROM store_campaigns WHERE status='published' AND (starts_at IS NULL OR starts_at<=now()) AND (ends_at IS NULL OR ends_at>now()) ORDER BY updated_at DESC LIMIT 100`);
   entries.push(...campaigns.map(c=>({url:base+"/campaigns/"+c.slug,lastModified:new Date(c.updated_at),changeFrequency:"monthly" as const,priority:.6})));
  }catch{/* Static routes remain indexable while the catalogue database is unavailable. */}
 }
 return entries;
}
