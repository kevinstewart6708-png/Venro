"use client";
import Image from "next/image";
import type {CSSProperties} from "react";
import {useEffect,useMemo,useState} from "react";

type Props={src:string|null|undefined;alt:string;fill?:boolean;sizes?:string;priority?:boolean;className?:string;style?:CSSProperties;deliveryWidth?:number};

function cloudinaryDeliveryUrl(source:string,width:number){
 const uploadMarker="/image/upload/";
 const uploadIndex=source.indexOf(uploadMarker);
 const versionMatch=source.match(/\\/v\\d+\\//);
 if(uploadIndex<0||!versionMatch||versionMatch.index===undefined)return source;
 const versionIndex=versionMatch.index;
 const prefix=source.slice(0,versionIndex);
 const suffix=source.slice(versionIndex+1);
 const hasFormat=/\\/f_auto(?:,|\\/)/.test(prefix);
 const hasQuality=/\\/q_auto(?:,|\\/)/.test(prefix);
 const transforms=[...(hasFormat?[]:["f_auto"]),...(hasQuality?[]:["q_auto"]),"w_"+width,"c_limit"];
 return prefix+transforms.join(",")+"/"+suffix;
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
