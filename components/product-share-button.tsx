"use client";
import {useState} from "react";

export default function ProductShareButton({slug,name,compact=false}:{slug:string;name:string;compact?:boolean}){
 const [status,setStatus]=useState("");
 async function share(){
  const url=new URL("/product/"+encodeURIComponent(slug),window.location.origin).toString();
  const payload={title:name,text:"Take a look at "+name+" from VÉNRO.",url};
  try{
   if(typeof navigator.share==="function"){
    await navigator.share(payload);
    setStatus("Shared");
    return;
   }
   if(navigator.clipboard?.writeText){
    await navigator.clipboard.writeText(url);
    setStatus("Link copied");
    return;
   }
   setStatus("Sharing isn't available on this device");
  }catch(error){
   if(error instanceof Error&&error.name==="AbortError")return;
   try{await navigator.clipboard.writeText(url);setStatus("Link copied");}
   catch{setStatus("Unable to share this link");}
  }
 }
 return <div className={"product-share-wrap"+(compact?" compact":"")}>
  <button type="button" className="product-share-button" onClick={share} aria-label={"Share "+name}>
   <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.7 10.7 6.6-4.4M8.7 13.3l6.6 4.4"/></svg>
   <span>{status||"Share"}</span>
  </button>
 </div>;
}
