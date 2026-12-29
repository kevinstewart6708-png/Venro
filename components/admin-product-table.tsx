"use client";

import Image from "next/image";
import Link from "next/link";
import {useMemo,useState} from "react";

type Row={id:string;name:string;slug:string;status:string;identity_verified:boolean;price_review_status:string|null;price_source_url:string|null;category:string|null;sku:string|null;image_url:string|null;price_minor:string|null;stock_quantity:number|null;variant_count:number;verified_variant_count:number;benchmarked_variant_count:number};
type Filter="all"|"research"|"held"|"approved"|"stock";
export default function AdminProductTable({rows}:{rows:Row[]}){
 const [search,setSearch]=useState("");
 const [category,setCategory]=useState("ALL");
 const [filter,setFilter]=useState<Filter>("all");
 const [sort,setSort]=useState("catalogue");
 const categories=useMemo(()=>["ALL",...Array.from(new Set(rows.map(row=>row.category??"UNCATEGORIZED"))).sort()], [rows]);
 const filtered=useMemo(()=>{
  const q=search.trim().toLowerCase();
  return rows.filter(row=>{
   const matchesText=!q||[row.name,row.slug,row.sku??"",row.category??""].join(" ").toLowerCase().includes(q);
   const matchesCategory=category==="ALL"||(row.category??"UNCATEGORIZED")===category;
   const matchesFilter=filter==="all"||
    (filter==="research"&&row.benchmarked_variant_count>0)||
    (filter==="held"&&(row.variant_count===0||row.verified_variant_count<row.variant_count))||
    (filter==="approved"&&row.identity_verified&&row.variant_count>0&&row.verified_variant_count===row.variant_count)||
    (filter==="stock"&&Number(row.stock_quantity??0)>0);
   return matchesText&&matchesCategory&&matchesFilter;
  }).sort((a,b)=>{
   if(sort==="price-low")return Number(a.price_minor??0)-Number(b.price_minor??0);
   if(sort==="price-high")return Number(b.price_minor??0)-Number(a.price_minor??0);
   if(sort==="name")return a.name.localeCompare(b.name);
   return a.slug.localeCompare(b.slug);
  });
 },[rows,search,category,filter,sort]);
 const benchmarked=rows.filter(row=>row.benchmarked_variant_count>0).length;
 const held=rows.filter(row=>row.variant_count===0||row.verified_variant_count<row.variant_count).length;
 const approved=rows.filter(row=>row.identity_verified&&row.variant_count>0&&row.verified_variant_count===row.variant_count).length;
 const stock=rows.reduce((sum,row)=>sum+Number(row.stock_quantity??0),0);
 const tabs:{value:Filter;label:string;count:number}[]=[
  {value:"all",label:"ALL PIECES",count:rows.length},
  {value:"research",label:"PRICE REVIEW",count:benchmarked},
  {value:"held",label:"HELD / SOURCE NEEDED",count:held},
  {value:"approved",label:"APPROVED",count:approved},
  {value:"stock",label:"IN STOCK",count:rows.filter(row=>Number(row.stock_quantity??0)>0).length}
 ];
 return <section className="admin-product-table">
  <div className="admin-catalogue-metrics">
   <article><small>CATALOGUE</small><strong>{rows.length.toString().padStart(3,"0")}</strong></article>
   <article><small>BENCHMARKED</small><strong>{benchmarked.toString().padStart(3,"0")}</strong></article>
   <article><small>HELD / SOURCE NEEDED</small><strong>{held.toString().padStart(3,"0")}</strong></article>
   <article><small>APPROVED</small><strong>{approved.toString().padStart(3,"0")}</strong></article>
   <article><small>UNITS IN STOCK</small><strong>{stock.toString().padStart(3,"0")}</strong></article>
  </div>
  <div className="admin-product-filters" role="search">
   <label className="admin-product-search"><span>FIND A PIECE</span><input type="search" placeholder="Search name, SKU, category…" value={search} onChange={e=>setSearch(e.target.value)}/></label>
   <label><span>CATEGORY</span><select value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(item=><option key={item} value={item}>{item==="ALL"?"ALL CATEGORIES":item.toUpperCase()}</option>)}</select></label>
   <label><span>SORT</span><select value={sort} onChange={e=>setSort(e.target.value)}><option value="catalogue">CATALOGUE ORDER</option><option value="name">NAME A–Z</option><option value="price-low">PRICE LOW–HIGH</option><option value="price-high">PRICE HIGH–LOW</option></select></label>
  </div>
  <div className="admin-product-tabs" aria-label="Catalogue status filters">{tabs.map(tab=><button type="button" key={tab.value} className={filter===tab.value?"active":""} onClick={()=>setFilter(tab.value)} aria-pressed={filter===tab.value}>{tab.label}<b>{tab.count.toString().padStart(2,"0")}</b></button>)}</div>
  <div className="admin-product-results"><span>{filtered.length.toString().padStart(3,"0")} RESULTS</span><span>{filter==="all"?"ALL RECORDS":tabs.find(tab=>tab.value===filter)?.label}</span></div>
  <div className="admin-product-scroll"><table className="admin-product-data">
   <thead><tr>{["ITEM","CATEGORY","SKU","SUGGESTED PRICE","SOURCE","VARIANTS","REVIEW GATE","STOCK","STATUS"].map(label=><th key={label}>{label}</th>)}</tr></thead>
   <tbody>{filtered.map(row=><tr key={row.id}>
    <td><div className="admin-product-item">{row.image_url?<Image src={row.image_url} alt="" width={50} height={60} style={{objectFit:"cover"}}/>:<span className="admin-product-placeholder">V</span>}<div><Link href={"/admin/products/"+row.id}>{row.name} ↗</Link><small>{row.slug}</small></div></div></td>
    <td>{row.category??"—"}</td>
    <td className="admin-product-sku">{row.sku??"—"}</td>
    <td>{row.price_minor===null?"—":new Intl.NumberFormat("en-NG",{style:"currency",currency:"NGN",maximumFractionDigits:0}).format(Number(row.price_minor)/100)}</td>
    <td>{row.price_source_url?<a className="admin-source-link" href={row.price_source_url} target="_blank" rel="noreferrer">VIEW COMPARATOR ↗</a>:<span className="admin-hold-label">{row.slug==="asset-086"?"RESHOOT NEEDED":row.name.startsWith("SOURCE PHOTO ARCHIVE")?"SOURCE ARCHIVE":"RESEARCH NEEDED"}</span>}</td>
    <td><strong>{row.variant_count}</strong><small style={{display:"block",fontSize:10,opacity:.7}}>{row.verified_variant_count}/{row.variant_count} price verified</small></td>
    <td><span className={"admin-review-state "+(row.price_review_status==="researching"?"is-researching":row.price_review_status==="verified"&&row.identity_verified?"is-approved":"is-held")}>{row.price_review_status==="researching"?"BENCHMARKED / YOUR REVIEW":row.price_review_status==="verified"&&row.identity_verified?"IDENTITY + PRICE VERIFIED":"IDENTITY / PRICE UNVERIFIED"}</span></td>
    <td>{row.stock_quantity??0}</td>
    <td><span className="admin-status-chip">{row.status.toUpperCase()}</span></td>
   </tr>)}</tbody>
  </table></div>
  {filtered.length===0&&<div className="admin-product-empty">No product records match these filters. Clear the search or choose another review state.</div>}
  <p className="admin-product-table-foot">Select an item to change its Naira price, comparator, research notes, product identity, product details, image, size/colour variants and stock. Market benchmarks are not supplier costs or authenticity certificates.</p>
 </section>;
}
