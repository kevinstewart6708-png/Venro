"use client";
import ProductImage from "@/components/product-image";
import {useMemo,useRef,useState} from "react";
type Product={id:string;name:string;slug:string};
type Media={id:string;product_id:string;product_name:string;slug:string;secure_url:string;alt_text:string|null;is_primary:boolean;sort_order:number;created_at:string};
export default function AdminMediaLibrary({products,initialImages}:{products:Product[];initialImages:Media[]}){
 const [productId,setProductId]=useState(products[0]?.id??"");
 const [images,setImages]=useState(initialImages);
 const [filter,setFilter]=useState("");
 const [busy,setBusy]=useState(false);
 const [progress,setProgress]=useState("");
 const input=useRef<HTMLInputElement>(null);
 const visible=useMemo(()=>images.filter(x=>(x.product_name+" "+x.slug+" "+(x.alt_text??"")).toLowerCase().includes(filter.toLowerCase())),[images,filter]);
 async function upload(files:FileList|null){
  if(!files?.length)return;
  if(!productId){setProgress("Create a product before uploading its images.");return;}
  const selected=Array.from(files);setBusy(true);let completed=0;let errors=0;
  for(const file of selected){
   setProgress("Uploading "+(completed+errors+1)+" of "+selected.length+" — "+file.name);
   try{
    const body=new FormData();body.append("file",file);
    const response=await fetch("/api/admin/products/"+productId+"/images",{method:"POST",body});
    const data=await response.json();if(!response.ok)throw new Error(data.error||"Upload failed");
    const product=products.find(p=>p.id===productId)!;
    setImages(current=>[{id:data.id,product_id:productId,product_name:product.name,slug:product.slug,secure_url:data.url,alt_text:file.name,is_primary:data.isPrimary,sort_order:current.filter(x=>x.product_id===productId).length,created_at:new Date().toISOString()},...current]);
    completed++;
   }catch(e){errors++;setProgress(e instanceof Error?e.message:"An image could not be uploaded.");}
  }
  setBusy(false);setProgress(completed+" uploaded"+(errors?", "+errors+" failed":"")+".");
  if(input.current)input.current.value="";
 }
 async function makePrimary(image:Media){
  setProgress("Updating primary image…");
  try{
   const response=await fetch("/api/admin/products/"+image.product_id+"/images",{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify({imageId:image.id})});
   const data=await response.json();if(!response.ok)throw new Error(data.error||"Unable to update primary image.");
   setImages(current=>current.map(x=>x.product_id===image.product_id?{...x,is_primary:x.id===image.id}:x));setProgress("Primary image updated for "+image.product_name+".");
  }catch(e){setProgress(e instanceof Error?e.message:"Network error while updating primary image.");}
 }
 return <section className="admin-media" style={{maxWidth:"none",marginTop:26}}>
  <div className="admin-media-head"><div><div className="eyebrow">UPLOAD / CLOUDINARY</div><h2 className="serif">Add product imagery.</h2><p className="muted">Choose a catalogue product, then upload one or multiple JPG, PNG, WebP or AVIF images. Each file is uploaded to the VÉNRO Cloudinary products folder and attached to the selected product.</p></div><label className="cta admin-upload">{busy?"UPLOADING…":"SELECT IMAGES ↗"}<input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple disabled={busy||!products.length} onChange={e=>void upload(e.target.files)}/></label></div>
  <div className="admin-media-toolbar"><label>ASSIGN UPLOADS TO<select value={productId} onChange={e=>setProductId(e.target.value)} disabled={busy}><option value="">Choose product</option>{products.map(p=><option key={p.id} value={p.id}>{p.name} / {p.slug}</option>)}</select></label><label>SEARCH MEDIA<input value={filter} onChange={e=>setFilter(e.target.value)} placeholder="Product, slug or image name"/></label></div>
  {progress&&<p role="status" className="muted" style={{fontSize:11,margin:"16px 0"}}>{progress}</p>}
  <div className="admin-media-summary"><span>{images.length} ASSETS IN CATALOGUE</span><span>{products.length} PRODUCTS</span><span>{images.filter(image=>!image.alt_text?.trim()).length} MISSING ALT TEXT</span><span>MAX 10 MB / IMAGE</span></div>
  <div className="admin-media-grid">{visible.map(image=><article key={image.id} className={image.is_primary?"is-primary":""}><div className="admin-media-image"><ProductImage src={image.secure_url} alt={image.alt_text??image.product_name} fill deliveryWidth={560} sizes="(max-width:760px) 45vw, 220px" style={{objectFit:"cover"}}/></div><div className="admin-media-meta"><span>{image.is_primary?"PRIMARY":"GALLERY"} · {image.product_name}</span>{!image.is_primary&&<button type="button" onClick={()=>void makePrimary(image)}>MAKE PRIMARY</button>}</div><div className="admin-media-url">{image.slug}</div></article>)}</div>
  {!visible.length&&<div className="muted" style={{border:"1px solid #303630",padding:22}}>{images.length?"No assets match this search.":"No product images have been attached yet."}</div>}
 </section>;
}