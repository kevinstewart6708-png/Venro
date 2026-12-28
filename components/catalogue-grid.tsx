"use client";
import Link from "next/link";
import ProductImage from "@/components/product-image";
import {useMemo,useState} from "react";
import {SaveProductButton} from "@/components/saved-products";
type Product={id:string;name:string;slug:string;description:string|null;category:string|null;image_url:string|null;price_minor:string|null;currency:string;price_verified?:boolean;in_stock?:boolean};
export default function CatalogueGrid({products}:{products:Product[]}){
 const [search,setSearch]=useState("");
 const [category,setCategory]=useState("ALL");
 const [sort,setSort]=useState("newest");
 const [minPrice,setMinPrice]=useState("");
 const [maxPrice,setMaxPrice]=useState("");
 const [availability,setAvailability]=useState("ALL");
 const [page,setPage]=useState(1);
 const pageSize=12;
 const categories=useMemo(()=>["ALL",...Array.from(new Set(products.map(p=>p.category??"OTHER"))).sort((a,b)=>a.localeCompare(b))],[products]);
 const visible=useMemo(()=>products.filter(p=>{
  const term=search.trim().toLowerCase();
  const matchesSearch=!term||(p.name+" "+(p.category??"")+" "+(p.description??"")).toLowerCase().includes(term);
  const price=p.price_minor?Number(p.price_minor):null;
  const matchesMin=!minPrice||(price!==null&&price>=Number(minPrice)*100);
  const matchesMax=!maxPrice||(price!==null&&price<=Number(maxPrice)*100);
  return matchesSearch&&(category==="ALL"||(p.category??"OTHER")===category)&&matchesMin&&matchesMax&&(availability==="ALL"||(availability==="IN_STOCK"&&p.in_stock));
 }).sort((a,b)=>sort==="price-low"?(Number(a.price_minor||0)-Number(b.price_minor||0)):sort==="price-high"?(Number(b.price_minor||0)-Number(a.price_minor||0)):sort==="name"?a.name.localeCompare(b.name):0),[products,category,search,sort,minPrice,maxPrice,availability]);
 const totalPages=Math.max(1,Math.ceil(visible.length/pageSize));
 const currentPage=Math.min(page,totalPages);
 const pageItems=visible.slice((currentPage-1)*pageSize,currentPage*pageSize);
 function clear(){setSearch("");setCategory("ALL");setSort("newest");setMinPrice("");setMaxPrice("");setAvailability("ALL");setPage(1);}
 return <>
  <div className="catalogue-controls">
   <input aria-label="Search products" placeholder="Search pieces, categories or details…" value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}}/>
   <select aria-label="Filter category" value={category} onChange={e=>{setCategory(e.target.value);setPage(1);}}>{categories.map(x=><option key={x} value={x}>{x==="ALL"?"ALL CATEGORIES":x.toUpperCase()}</option>)}</select>
   <select aria-label="Sort products" value={sort} onChange={e=>{setSort(e.target.value);setPage(1);}}><option value="newest">NEWEST</option><option value="price-low">PRICE: LOW TO HIGH</option><option value="price-high">PRICE: HIGH TO LOW</option><option value="name">NAME: A TO Z</option></select>
   <input aria-label="Minimum price in naira" inputMode="numeric" type="number" min="0" step="500" placeholder="MIN PRICE (₦)" value={minPrice} onChange={e=>{setMinPrice(e.target.value);setPage(1);}}/>
   <input aria-label="Maximum price in naira" inputMode="numeric" type="number" min="0" step="500" placeholder="MAX PRICE (₦)" value={maxPrice} onChange={e=>{setMaxPrice(e.target.value);setPage(1);}}/>
   <select aria-label="Filter availability" value={availability} onChange={e=>{setAvailability(e.target.value);setPage(1);}}><option value="ALL">ALL AVAILABILITY</option><option value="IN_STOCK">IN STOCK ONLY</option></select>
  </div>
  <div className="catalogue-resultbar"><p className="catalogue-count">{visible.length} MATCHING PIECES / {products.length} CATALOGUE PIECES</p><button type="button" onClick={clear}>RESET FILTERS ↺</button></div>
  {visible.length===0?<div className="catalogue-empty"><p className="muted">No pieces match those filters.</p><button type="button" onClick={clear}>CLEAR ALL FILTERS</button></div>:<div className="shopgrid">{pageItems.map(p=><article className="producttile" key={p.id}><Link className="catalogue-product-link" href={"/product/"+p.slug}><div className="productvisual">{p.image_url?<ProductImage src={p.image_url} alt={p.name} fill deliveryWidth={720} sizes="(max-width:760px) 50vw, 30vw" style={{objectFit:"contain"}}/>:<span>V / VÉNRO</span>}</div><div className="eyebrow" style={{marginTop:18}}>{p.category??"VÉNRO"}</div><h3>{p.name}</h3><div className="muted">{p.price_minor?new Intl.NumberFormat("en-NG",{style:"currency",currency:p.currency??"NGN",maximumFractionDigits:0}).format(Number(p.price_minor)/100):"PRICE ON REQUEST"}</div>{p.in_stock&&<small className="catalogue-stock">AVAILABLE NOW</small>}</Link><div className="catalogue-save"><SaveProductButton product={{slug:p.slug,name:p.name,category:p.category,image_url:p.image_url,price_minor:p.price_minor,currency:p.currency}}/></div></article>)}</div>}
  {visible.length>pageSize&&<nav className="catalogue-pagination" aria-label="Catalogue pages"><button type="button" onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={currentPage===1}>← PREVIOUS</button><div className="catalogue-page-numbers">{Array.from({length:totalPages},(_,i)=>i+1).map(n=><button type="button" key={n} onClick={()=>setPage(n)} aria-current={currentPage===n?"page":undefined} className={currentPage===n?"is-current":""}>{String(n).padStart(2,"0")}</button>)}</div><button type="button" onClick={()=>setPage(p=>Math.min(totalPages,p+1))} disabled={currentPage===totalPages}>NEXT →</button></nav>}
 </>;
}
