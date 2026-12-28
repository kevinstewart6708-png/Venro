"use client";
import Link from "next/link";
import ProductImage from "@/components/product-image";
import {useEffect,useMemo,useState} from "react";
import {SaveProductButton} from "@/components/saved-products";
import ProductShareButton from "@/components/product-share-button";
type Product={id:string;name:string;slug:string;description:string|null;category:string|null;image_url:string|null;secondary_image_url?:string|null;price_minor:string|null;currency:string;price_verified?:boolean;in_stock?:boolean};
export default function CatalogueGrid({products}:{products:Product[]}){
 const [search,setSearch]=useState("");
 const [category,setCategory]=useState("ALL");
 const [sort,setSort]=useState("newest");
 const [minPrice,setMinPrice]=useState("");
 const [maxPrice,setMaxPrice]=useState("");
 const [availability,setAvailability]=useState("ALL");
 const [page,setPage]=useState(1);
 const [filtersOpen,setFiltersOpen]=useState(false);
 const pageSize=12;
 const categories=useMemo(()=>["ALL",...Array.from(new Set(products.map(p=>p.category??"OTHER"))).sort((a,b)=>a.localeCompare(b))],[products]);
 useEffect(()=>{
  const params=new URLSearchParams(window.location.search);
  const initialSearch=params.get("search");
  const initialCategory=params.get("category");
  const initialSort=params.get("sort");
  if(initialSearch)setSearch(initialSearch);
  if(initialCategory){
   const match=categories.find(value=>value.toLowerCase()===initialCategory.toLowerCase());
   if(match)setCategory(match);
  }
  if(initialSort&&["newest","price-low","price-high","name"].includes(initialSort))setSort(initialSort);
 },[categories]);
 const activeFilters=search||category!=="ALL"||minPrice||maxPrice||availability!=="ALL";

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
  <div className="catalogue-search-row">
   <input className="catalogue-search" aria-label="Search products" placeholder="Search pieces, categories or details…" value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}}/>
  </div>
  <div className="catalogue-filter-heading">
   <span className="catalogue-count">Showing {visible.length} of {products.length} pieces</span>
   <button type="button" className="catalogue-filter-toggle" aria-expanded={filtersOpen} onClick={()=>setFiltersOpen(open=>!open)}><span>{filtersOpen?"CLOSE FILTERS":"FILTER & SORT"}</span><span aria-hidden="true">{filtersOpen?"−":"＋"}</span></button>
  </div>
  {filtersOpen&&<div className="catalogue-controls">
   <select aria-label="Filter category" value={category} onChange={e=>{setCategory(e.target.value);setPage(1);}}>{categories.map(x=><option key={x} value={x}>{x==="ALL"?"All categories":x}</option>)}</select>
   <select aria-label="Sort products" value={sort} onChange={e=>{setSort(e.target.value);setPage(1);}}><option value="newest">Newest</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="name">Name: A to Z</option></select>
   <input aria-label="Minimum price in naira" inputMode="numeric" type="number" min="0" step="500" placeholder="MIN PRICE (₦)" value={minPrice} onChange={e=>{setMinPrice(e.target.value);setPage(1);}}/>
   <input aria-label="Maximum price in naira" inputMode="numeric" type="number" min="0" step="500" placeholder="MAX PRICE (₦)" value={maxPrice} onChange={e=>{setMaxPrice(e.target.value);setPage(1);}}/>
   <select aria-label="Filter availability" value={availability} onChange={e=>{setAvailability(e.target.value);setPage(1);}}><option value="ALL">ALL AVAILABILITY</option><option value="IN_STOCK">IN STOCK ONLY</option></select>
  </div>}
  <div className="catalogue-resultbar">{activeFilters&&<button type="button" onClick={clear}>Clear all filters</button>}</div>
  {activeFilters&&<div className="catalogue-active-filters" aria-label="Active filters">
   {search&&<button type="button" onClick={()=>{setSearch("");setPage(1);}}>Search: {search} ×</button>}
   {category!=="ALL"&&<button type="button" onClick={()=>{setCategory("ALL");setPage(1);}}>Category: {category} ×</button>}
   {minPrice&&<button type="button" onClick={()=>{setMinPrice("");setPage(1);}}>From ₦{Number(minPrice).toLocaleString("en-NG")} ×</button>}
   {maxPrice&&<button type="button" onClick={()=>{setMaxPrice("");setPage(1);}}>To ₦{Number(maxPrice).toLocaleString("en-NG")} ×</button>}
   {availability!=="ALL"&&<button type="button" onClick={()=>{setAvailability("ALL");setPage(1);}}>In stock ×</button>}
  </div>}
  {visible.length===0?<div className="catalogue-empty"><p className="muted">No pieces match those filters.</p><button type="button" onClick={clear}>Clear filters</button></div>:<div className="shopgrid">{pageItems.map((p,index)=><article className="producttile" key={p.id}><Link className="catalogue-product-link" href={"/product/"+p.slug}><div className="productvisual">{p.image_url?<><ProductImage src={p.image_url} alt={p.name} fill deliveryWidth={900} sizes="(max-width:760px) 50vw, 30vw" className="catalogue-product-image catalogue-product-image-primary" style={{objectFit:"contain"}}/>{p.secondary_image_url&&<ProductImage src={p.secondary_image_url} alt="" fill deliveryWidth={900} sizes="(max-width:760px) 50vw, 30vw" className="catalogue-product-image catalogue-product-image-secondary" style={{objectFit:"contain"}}/>}</>:<span className="catalogue-image-placeholder">VÉNRO</span>}</div><div className="catalogue-product-meta"><span>{p.category??"THE COLLECTION"}</span><span>{p.in_stock?"IN STOCK":"EXPLORE"}</span></div><h3>{p.name}</h3><div className="catalogue-product-price">{p.price_minor?new Intl.NumberFormat("en-NG",{style:"currency",currency:p.currency??"NGN",maximumFractionDigits:0}).format(Number(p.price_minor)/100):"Price on request"}</div></Link><div className="catalogue-card-actions"><SaveProductButton product={{slug:p.slug,name:p.name,category:p.category,image_url:p.image_url,price_minor:p.price_minor,currency:p.currency}}/><ProductShareButton slug={p.slug} name={p.name} compact/></div></article>)}</div>}
  {visible.length>pageSize&&<nav className="catalogue-pagination" aria-label="Catalogue pages"><button type="button" onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={currentPage===1}>← Previous</button><div className="catalogue-page-numbers">{(totalPages<=4?Array.from({length:totalPages},(_,i)=>i+1):currentPage<=3?[1,2,3,"ellipsis",totalPages]:currentPage>=totalPages-2?[1,"ellipsis",totalPages-2,totalPages-1,totalPages]:[1,"ellipsis",currentPage-1,currentPage,currentPage+1,"ellipsis",totalPages]).map((item,index)=>item==="ellipsis"?<span className="catalogue-page-ellipsis" key={"ellipsis-"+index} aria-hidden="true">…</span>:<button type="button" key={item} onClick={()=>setPage(item as number)} aria-current={currentPage===item?"page":undefined} className={currentPage===item?"is-current":""}>{String(item).padStart(2,"0")}</button>)}</div><button type="button" onClick={()=>setPage(p=>Math.min(totalPages,p+1))} disabled={currentPage===totalPages}>Next →</button></nav>}
 </>;
}
