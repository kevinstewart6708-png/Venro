"use client";
import {useState} from "react";
type Variant={id:string;sku:string;size:string|null;color:string|null;price_minor:string;stock_quantity:number;price_review_status:string;price_source_url:string|null;price_notes:string|null;is_active:boolean};
type Draft={sku:string;size:string;color:string;priceNaira:string;stockQuantity:string;sourceUrl:string;notes:string};
const blank=():Draft=>({sku:"",size:"",color:"",priceNaira:"",stockQuantity:"0",sourceUrl:"",notes:""});
export default function AdminVariants({productId,variants}:{productId:string;variants:Variant[]}){
 const [rows,setRows]=useState(variants.map(v=>({...v,priceNaira:(Number(v.price_minor)/100).toString()})));
 const [draft,setDraft]=useState<Draft>(blank());
 const [busy,setBusy]=useState("");
 const [message,setMessage]=useState("");
 function edit(id:string,key:"sku"|"size"|"color"|"priceNaira"|"stock_quantity"|"sourceUrl"|"notes"|"price_review_status",value:string){setRows(current=>current.map(v=>v.id===id?{...v,[key]:value,...((key==="priceNaira"||key==="sourceUrl"||key==="notes"||key==="size"||key==="color")&&v.price_review_status==="verified"?{price_review_status:"researching",is_active:false}:{})}:v));}
 async function save(row:typeof rows[number]){setBusy(row.id);setMessage("");try{const r=await fetch("/api/admin/variants/"+row.id,{method:"PATCH",headers:{"content-type":"application/json"},body:JSON.stringify({sku:row.sku,size:row.size||null,color:row.color||null,priceNaira:Number(row.priceNaira),stockQuantity:Number(row.stock_quantity),sourceUrl:row.price_source_url??"",notes:row.price_notes??"",priceReviewStatus:row.price_review_status})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Unable to update variant");setRows(current=>current.map(v=>v.id===row.id?{...v,is_active:row.price_review_status==="verified",price_minor:String(Math.round(Number(row.priceNaira)*100)),price_review_status:row.price_review_status,stock_quantity:Number(row.stock_quantity)}:v));setMessage("Variant "+row.sku+" saved.");}catch(e){setMessage(e instanceof Error?e.message:"Unable to save variant");}finally{setBusy("");}}
 async function add(e:React.FormEvent){e.preventDefault();setBusy("new");setMessage("");try{const r=await fetch("/api/admin/products/"+productId+"/variants",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({sku:draft.sku,size:draft.size,color:draft.color,priceNaira:Number(draft.priceNaira),stockQuantity:Number(draft.stockQuantity),sourceUrl:draft.sourceUrl,notes:draft.notes})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Unable to add variant");const v=d.variant;setRows(current=>[...current,{...v,priceNaira:(Number(v.price_minor)/100).toString()}]);setDraft(blank());setMessage("Variant created. It remains inactive until its product identity and price are verified.");}catch(e){setMessage(e instanceof Error?e.message:"Unable to add variant");}finally{setBusy("");}}
 return <section className="admin-variants">
  <div className="eyebrow">VARIANT STUDIO / SIZE · COLOUR · STOCK</div>
  <h2 className="serif" style={{fontSize:38,fontWeight:400,margin:"12px 0"}}>Product variants.</h2>
  <p className="muted" style={{fontSize:12,lineHeight:1.8,maxWidth:660}}>Create a separate SKU for each size or colour combination. New variants are inactive until the parent product identity and the variant's individual price research are approved.</p>
  <div className="admin-variant-list">{rows.map(row=><article className="admin-variant-card" key={row.id}>
   <div className="admin-variant-heading"><div><strong>{row.sku}</strong><span>{row.is_active?"ACTIVE":"INACTIVE"} · {row.price_review_status.toUpperCase()}</span></div><button type="button" className="admin-secondary" onClick={()=>void save(row)} disabled={busy===row.id}>{busy===row.id?"SAVING…":"SAVE VARIANT"}</button></div>
   <div className="admin-variant-fields">
    <label>SKU<input value={row.sku} onChange={e=>edit(row.id,"sku",e.target.value)}/></label>
    <label>Size<input placeholder="e.g. M / 42" value={row.size??""} onChange={e=>edit(row.id,"size",e.target.value)}/></label>
    <label>Colour<input placeholder="e.g. Black" value={row.color??""} onChange={e=>edit(row.id,"color",e.target.value)}/></label>
    <label>Price (NGN)<input type="number" min="0" step="1" value={row.priceNaira} onChange={e=>edit(row.id,"priceNaira",e.target.value)}/></label>
    <label>Stock<input type="number" min="0" step="1" value={row.stock_quantity} onChange={e=>edit(row.id,"stock_quantity",e.target.value)}/></label>
    <label>Price review<select value={row.price_review_status} onChange={e=>edit(row.id,"price_review_status",e.target.value)}><option value="unverified">Unverified</option><option value="researching">Researching</option><option value="verified">Verified</option><option value="rejected">Rejected</option></select></label>
   </div>
   <label className="admin-variant-wide">Comparator URL<input type="url" value={row.price_source_url??""} onChange={e=>edit(row.id,"sourceUrl",e.target.value)}/></label>
   <label className="admin-variant-wide">Review notes<textarea value={row.price_notes??""} onChange={e=>edit(row.id,"notes",e.target.value)}/></label>
  </article>)}</div>
  <form onSubmit={add} className="admin-variant-create">
   <h3 className="serif">Add a size or colour.</h3>
   <div className="admin-variant-fields">
    <label>Unique SKU<input required value={draft.sku} onChange={e=>setDraft(v=>({...v,sku:e.target.value.toUpperCase()}))} placeholder="VNR-ITEM-M-BLK"/></label>
    <label>Size<input value={draft.size} onChange={e=>setDraft(v=>({...v,size:e.target.value}))} placeholder="M / 42"/></label>
    <label>Colour<input value={draft.color} onChange={e=>setDraft(v=>({...v,color:e.target.value}))} placeholder="Black"/></label>
    <label>Price (NGN)<input required type="number" min="0" step="1" value={draft.priceNaira} onChange={e=>setDraft(v=>({...v,priceNaira:e.target.value}))}/></label>
    <label>Starting stock<input type="number" min="0" step="1" value={draft.stockQuantity} onChange={e=>setDraft(v=>({...v,stockQuantity:e.target.value}))}/></label>
    <label>Comparator URL<input type="url" value={draft.sourceUrl} onChange={e=>setDraft(v=>({...v,sourceUrl:e.target.value}))}/></label>
   </div>
   <label className="admin-variant-wide">Research notes<textarea value={draft.notes} onChange={e=>setDraft(v=>({...v,notes:e.target.value}))} placeholder="Exact variant match, price comparison, seller and date checked."/></label>
   <button className="cta" disabled={busy==="new"}>{busy==="new"?"CREATING…":"ADD VARIANT ↗"}</button>
  </form>
  {message&&<p className="muted" role="status">{message}</p>}
 </section>;
}
