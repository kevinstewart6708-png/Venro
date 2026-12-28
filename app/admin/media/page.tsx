import Link from "next/link";
import {query} from "@/lib/db";
import AdminMediaLibrary from "@/components/admin-media-library";
type Product={id:string;name:string;slug:string};
type Media={id:string;product_id:string;product_name:string;slug:string;secure_url:string;alt_text:string|null;is_primary:boolean;sort_order:number;created_at:string};
export const dynamic="force-dynamic";
export default async function AdminMediaPage(){
 let products:Product[]=[];let images:Media[]=[];let failed=false;
 try{[products,images]=await Promise.all([
  query<Product>("SELECT id,name,slug FROM products ORDER BY name"),
  query<Media>(`SELECT im.id,im.product_id,p.name product_name,p.slug,im.secure_url,im.alt_text,im.is_primary,im.sort_order,im.created_at FROM product_images im JOIN products p ON p.id=im.product_id ORDER BY im.created_at DESC LIMIT 250`)
 ]);}catch{failed=true;}
 return <main className="shell section"><header style={{display:"flex",justifyContent:"space-between",alignItems:"center",borderBottom:"1px solid #303630",paddingBottom:22}}><Link href="/admin" className="eyebrow">← CONTROL ROOM</Link><Link href="/" className="wordmark">VÉNRO</Link></header><div style={{padding:"44px 0 12px"}}><div className="eyebrow">ASSET MANAGEMENT / CLOUDINARY</div><h1 className="serif" style={{fontSize:"clamp(52px,8vw,82px)",fontWeight:400,margin:"12px 0"}}>Media library.</h1><p className="muted" style={{maxWidth:660,lineHeight:1.8,fontSize:13}}>Upload product photography directly to Cloudinary, attach it to a catalogue item and review every image already connected to the VÉNRO store. Uploads are restricted to authenticated admins.</p></div>{failed?<p className="muted" role="alert">The media library could not connect to the development catalogue. Check the database configuration and reload this page.</p>:<AdminMediaLibrary products={products} initialImages={images}/>}</main>;
}