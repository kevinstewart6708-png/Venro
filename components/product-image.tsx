"use client";
import Image from "next/image";
import type {CSSProperties} from "react";
import {useEffect,useMemo,useState} from "react";

type Props={src:string|null|undefined;alt:string;fill?:boolean;sizes?:string;priority?:boolean;className?:string;style?:CSSProperties;deliveryWidth?:number};

function cloudinaryDeliveryUrl(source:string,width:number){
 const marker="/image/upload/";
 const index=source.indexOf(marker);
 if(index<0)return source;
 const path=source.slice(index+marker.length);
 const asset=path.match(/(?:^|\\/)(v\\d+\\/.+)$/);
 if(!asset||asset.index===undefined)return source;
 const transforms=path.slice(0,asset.index).split("/").filter(Boolean).filter(part=>part!=="f_auto"&&part!=="q_auto");
 const delivery=`f_auto,q_auto,c_limit,w_${Math.max(320,Math.round(width))}`;
 return source.slice(0,index+marker.length)+[...transforms,delivery,asset[1]].filter(Boolean).join("/");
}

function cloudinaryOriginalUrl(source:string){
 const marker="/image/upload/";
 const index=source.indexOf(marker);
 if(index<0)return source;
 const path=source.slice(index+marker.length);
 const asset=path.match(/(?:^|\\/)(v\\d+\\/.+)$/);
 if(!asset)return source;
 return source.slice(0,index+marker.length)+asset[1];
}

export default function ProductImage({src,alt,fill=true,sizes="(max-width:760px) 100vw, 50vw",priority=false,className,style,deliveryWidth=900}:Props){
 const original=src??"";
 const optimized=useMemo(()=>original?cloudinaryDeliveryUrl(original,deliveryWidth):"",[original,deliveryWidth]);
 const fallback=useMemo(()=>original?cloudinaryOriginalUrl(original):"",[original]);
 const [current,setCurrent]=useState(optimized);
 const [failed,setFailed]=useState(false);
 useEffect(()=>{setCurrent(optimized);setFailed(false);},[optimized]);
 if(!original||failed)return <span className="product-image-fallback" role="img" aria-label={alt}>V / VÉNRO</span>;
 const source=current||optimized;
 return <Image src={source} alt={alt} fill={fill} sizes={sizes} priority={priority} unoptimized className={className} style={style} onError={()=>{if(fallback&&source!==fallback)setCurrent(fallback);else setFailed(true);}}/>;
}
