"use client";
import Image from "next/image";
import type {CSSProperties} from "react";
import {useEffect,useMemo,useState} from "react";

type Props={src:string|null|undefined;alt:string;fill?:boolean;sizes?:string;priority?:boolean;className?:string;style?:CSSProperties;deliveryWidth?:number};

function cloudinaryDeliveryUrl(source:string,_width:number){
 // Catalogue URLs already contain Cloudinary crop, pad, format and quality transforms.
 // Appending more transforms after f_auto/q_auto can produce invalid delivery chains.
 return source;
}

export default function ProductImage({src,alt,fill=true,sizes="(max-width:760px) 100vw, 50vw",priority=false,className,style,deliveryWidth=900}:Props){
 const original=src??"";
 const optimized=useMemo(()=>original?cloudinaryDeliveryUrl(original,deliveryWidth):"",[original,deliveryWidth]);
 const [current,setCurrent]=useState(optimized);
 const [failed,setFailed]=useState(false);
 useEffect(()=>{setCurrent(optimized);setFailed(false);},[optimized]);
 if(!original||failed)return <span className="product-image-fallback" aria-label={alt}>V / VÉNRO</span>;
 const source=current||optimized;
 return <Image src={source} alt={alt} fill={fill} sizes={sizes} priority={priority} unoptimized className={className} style={style} onError={()=>{if(source!==original)setCurrent(original);else setFailed(true);}}/>;
}
