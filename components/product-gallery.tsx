"use client";
import ProductImage from "@/components/product-image";
import {useEffect,useState} from "react";
type Media={id:string;secure_url:string;alt_text:string|null;is_primary:boolean};
export default function ProductGallery({images,productName}:{images:Media[];productName:string}){
 const [active,setActive]=useState(0);
 const [zoomed,setZoomed]=useState(false);
 const selected=images[active]??images[0];
 useEffect(()=>{if(!zoomed)return;const close=(event:KeyboardEvent)=>{if(event.key==="Escape")setZoomed(false);};window.addEventListener("keydown",close);document.body.style.overflow="hidden";return()=>{window.removeEventListener("keydown",close);document.body.style.overflow="";};},[zoomed]);
 if(!selected)return <div className="detail-image"/>;
 return <div className="detail-gallery">
  <button type="button" className="detail-image detail-image-zoom" onClick={()=>setZoomed(true)} aria-label={"Zoom in on "+productName}>
   <ProductImage key={selected.id} src={selected.secure_url} alt={selected.alt_text??productName} fill priority deliveryWidth={1400} sizes="(max-width:760px) 100vw, 55vw" style={{objectFit:"cover"}}/>
   <span className="gallery-zoom-hint">EXPLORE DETAIL ↗</span>
  </button>
  {images.length>1&&<div className="detail-thumbs" aria-label="Product images">{images.map((image,index)=><button type="button" key={image.id} className={index===active?"active":""} onClick={()=>setActive(index)} aria-label={"View product image "+(index+1)} aria-pressed={index===active}><ProductImage src={image.secure_url} alt="" fill deliveryWidth={240} sizes="90px" style={{objectFit:"cover"}}/></button>)}</div>}
  {zoomed&&<div className="gallery-zoom" role="dialog" aria-modal="true" aria-label={productName+" image detail"} onClick={()=>setZoomed(false)}><button type="button" className="gallery-zoom-close" onClick={()=>setZoomed(false)} aria-label="Close image detail">CLOSE ×</button><div className="gallery-zoom-image" onClick={event=>event.stopPropagation()}><ProductImage src={selected.secure_url} alt={selected.alt_text??productName} fill priority deliveryWidth={1800} sizes="100vw" style={{objectFit:"contain"}}/></div><span className="gallery-zoom-caption">{productName} / DETAIL VIEW</span></div>}
 </div>;
}
