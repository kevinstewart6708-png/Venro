import Link from "next/link";
import {query} from "@/lib/db";
export const dynamic="force-dynamic";
type Alert={id:string;email:string;product_name:string;slug:string;sku:string;size:string|null;color:string|null;status:string;attempt_count:number;last_error:string|null;created_at:string;sent_at:string|null};
type Count={status:string;count:string};
export default async function StockAlerts(){
  const [alerts,counts]=await Promise.all([
    query<Alert>(`SELECT a.id,a.email,p.name AS product_name,p.slug,v.sku,v.size,v.color,a.status,a.attempt_count,a.last_error,a.created_at,a.sent_at
      FROM back_in_stock_alerts a JOIN product_variants v ON v.id=a.variant_id JOIN products p ON p.id=v.product_id
      WHERE a.status<>'cancelled' ORDER BY a.created_at DESC LIMIT 300`),
    query<Count>("SELECT status,count(*)::text AS count FROM back_in_stock_alerts GROUP BY status ORDER BY status")
  ]);
  const total=(status:string)=>Number(counts.find(item=>item.status===status)?.count??0);
  const emailReady=Boolean(process.env.RESEND_API_KEY&&process.env.RESTOCK_FROM_EMAIL);
  return <main className="shell section">
    <Link href="/admin" className="eyebrow">← Control room</Link>
    <div className="eyebrow" style={{marginTop:42}}>Customer requests</div>
    <h1 className="serif" style={{fontSize:"clamp(42px,6vw,72px)",fontWeight:500}}>Restock alerts</h1>
    <p className="muted" style={{maxWidth:650,lineHeight:1.8}}>Customers can request an email when an exact size or colour returns. Requests are recorded against the product variant.</p>
    <div className="admin-metrics">
      <article><small>WAITING</small><strong>{total("pending")}</strong></article>
      <article><small>EMAILS SENT</small><strong>{total("sent")}</strong></article>
      <article><small>FAILED</small><strong>{total("failed")}</strong></article>
      <article><small>IN PROGRESS</small><strong>{total("sending")}</strong></article>
    </div>
    <p className="muted" style={{fontSize:12,marginBottom:24}}>Email delivery: <strong>{emailReady?"Connected":"Not configured"}</strong>{!emailReady?" · Add RESEND_API_KEY and RESTOCK_FROM_EMAIL to Render to send alerts automatically.":""}</p>
    <div style={{overflowX:"auto"}}><table className="admin-table"><thead><tr><th>PRODUCT</th><th>CUSTOMER EMAIL</th><th>OPTION</th><th>REQUESTED</th><th>STATUS</th><th>DETAIL</th></tr></thead><tbody>
      {alerts.map(a=><tr key={a.id}><td><Link href={"/product/"+a.slug}>{a.product_name}</Link><small>{a.sku}</small></td><td>{a.email}</td><td>{[a.size,a.color].filter(Boolean).join(" / ")||"Standard"}</td><td>{new Date(a.created_at).toLocaleDateString("en-NG",{day:"2-digit",month:"short",year:"numeric"})}</td><td>{a.status}</td><td>{a.sent_at?new Date(a.sent_at).toLocaleDateString("en-NG"):a.last_error??(a.attempt_count+" attempts")}</td></tr>)}
    </tbody></table></div>
    {!alerts.length&&<p className="muted">No restock requests yet.</p>}
  </main>;
}
