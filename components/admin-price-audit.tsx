type AuditRow={id:string;sku:string;previous_price_minor:string;new_price_minor:string;previous_source_url:string|null;new_source_url:string|null;previous_review_status:string|null;new_review_status:string|null;changed_by:string;reason:string;changed_at:string};
function money(value:string){return new Intl.NumberFormat("en-NG",{style:"currency",currency:"NGN",maximumFractionDigits:0}).format(Number(value)/100);}
export default function AdminPriceAudit({entries}:{entries:AuditRow[]}){
 return <section className="admin-price-audit">
  <div className="eyebrow">PRICE INTEGRITY / CHANGE HISTORY</div>
  <h2 className="serif">Price audit.</h2>
  {entries.length===0?<p className="muted">No price or evidence edits have been recorded yet. New changes made through the admin editor will appear here.</p>:<div className="admin-price-audit-list">{entries.map(entry=><article key={entry.id}>
   <div className="admin-price-audit-top"><strong>{entry.sku}</strong><time>{new Date(entry.changed_at).toLocaleString("en-NG",{dateStyle:"medium",timeStyle:"short"})}</time></div>
   <div className="admin-price-audit-values"><span>{money(entry.previous_price_minor)}</span><b>→</b><strong>{money(entry.new_price_minor)}</strong></div>
   <p>{entry.reason}</p>
   <div className="admin-price-audit-meta"><span>{entry.previous_review_status??"—"} → {entry.new_review_status??"—"}</span><span>{entry.changed_by}</span></div>
   <div className="admin-price-audit-links">{entry.previous_source_url&&<a href={entry.previous_source_url} target="_blank" rel="noreferrer">PREVIOUS SOURCE ↗</a>}{entry.new_source_url&&<a href={entry.new_source_url} target="_blank" rel="noreferrer">CURRENT SOURCE ↗</a>}</div>
  </article>)}</div>}
 </section>;
}
