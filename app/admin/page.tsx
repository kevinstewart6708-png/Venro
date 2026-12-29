import Link from "next/link";
import {query,databaseConfigured} from "@/lib/db";
import AdminPerformanceChart,{type PerformancePoint} from "@/components/admin-performance-chart";

const moduleGroups=[
 {label:"WORKSPACE",description:"Daily store operations",items:[["Orders","Review, fulfil and refund orders","/admin/orders"],["Client support","Customer conversations and team notes","/admin/support"],["Analytics","Revenue and store performance","/admin/analytics"]]},
 {label:"CATALOGUE",description:"Products and availability",items:[["Products","Catalogue, variants and pricing","/admin/products"],["Inventory","Stock levels and SKU tracking","/admin/inventory"],["Media library","Product imagery and galleries","/admin/media"],["Stock alerts","Size requests and availability","/admin/stock-alerts"]]},
 {label:"CLIENTS",description:"Customer relationships",items:[["Customers","Profiles and purchase history","/admin/customers"],["Reviews","Moderation and feedback","/admin/reviews"],["Loyalty","Membership and earned points","/admin/loyalty"]]},
 {label:"GROWTH",description:"Promotions and campaigns",items:[["Discounts","Codes and offer rules","/admin/discounts"],["Campaigns","Editorial drops and storefront campaigns","/admin/campaigns"]]},
 {label:"OPERATIONS",description:"Store configuration",items:[["Payments","Payment provider and transactions","/admin/payments"],["Shipping","Zones, rates and fulfilment","/admin/shipping"],["Staff & access","Team roles and permissions","/admin/staff"],["Settings","Store profile and integrations","/admin/settings"]]}
];

export const dynamic="force-dynamic";
export default async function Admin(){
 let stats={products:"—",orders:"—",customers:"—",drafts:"—",benchmarks:"—",held:"—",stock:"—",shipping:"—",pendingReviews:"—"};
 let connected=false;
 let performance:PerformancePoint[]=[];
 if(databaseConfigured()){
  try{
   const rows=await query<typeof stats>(`SELECT
    (SELECT count(*) FROM products)::text products,
    (SELECT count(*) FROM products WHERE status='draft')::text drafts,
    (SELECT count(*) FROM store_orders)::text orders,
    (SELECT count(*) FROM customer_profiles)::text customers,
    (SELECT count(*) FROM product_variants WHERE price_review_status='researching' AND price_minor>0 AND price_source_url IS NOT NULL)::text benchmarks,
    (SELECT count(*) FROM product_variants WHERE price_review_status='unverified')::text held,
    (SELECT count(*) FROM product_variants WHERE stock_quantity>0)::text stock,
    (SELECT count(*) FROM store_shipping_zones WHERE is_active)::text shipping,
    (SELECT count(*) FROM store_reviews WHERE status='pending')::text pendingReviews`);
   if(rows[0]){stats=rows[0];connected=true;}
   performance=await query<PerformancePoint>(`WITH days AS (SELECT generate_series(current_date-interval '13 days',current_date,interval '1 day')::date AS date_day),daily_orders AS (SELECT date_trunc('day',o.created_at)::date AS date_day,count(*)::text orders,COALESCE(sum(o.total_minor-COALESCE((SELECT sum(r.amount_minor) FROM store_refunds r WHERE r.order_id=o.id AND r.status='processed'),0)) FILTER(WHERE EXISTS(SELECT 1 FROM order_payments op WHERE op.order_id=o.id AND op.status IN ('successful','refunded'))),0)::text revenue FROM store_orders o WHERE o.created_at>=current_date-interval '13 days' AND o.created_at<current_date+interval '1 day' GROUP BY 1) SELECT to_char(d.date_day,'DD Mon') day_label,COALESCE(o.orders,'0') orders,COALESCE(o.revenue,'0') revenue FROM days d LEFT JOIN daily_orders o ON o.date_day=d.date_day ORDER BY d.date_day`);
  }catch{}
 }
 const readiness=[
  ["Database",connected?"Connected":"Not configured"],
  ["Paystack",process.env.PAYSTACK_SECRET_KEY?"Configured":"Needs secret"],
  ["Neon Auth",process.env.NEON_AUTH_BASE_URL&&process.env.NEON_AUTH_COOKIE_SECRET?"Configured":"Needs setup"],
  ["Cloudinary",process.env.CLOUDINARY_API_KEY&&process.env.CLOUDINARY_API_SECRET?"Configured":"Needs keys"],
  ["Public site URL",process.env.NEXT_PUBLIC_SITE_URL?"Configured":"Needs URL"]
 ];
 const attention=[
  {label:"Pricing verification",detail:"Variants awaiting verified individual pricing",value:stats.held,href:"/admin/products",state:stats.held==="0"?"clear":"review"},
  {label:"Draft products",detail:"Products not yet published",value:stats.drafts,href:"/admin/products",state:stats.drafts==="0"?"clear":"review"},
  {label:"Pending reviews",detail:"Customer feedback awaiting moderation",value:stats.pendingReviews,href:"/admin/reviews",state:stats.pendingReviews==="0"?"clear":"review"}
 ];
 const primaryMetrics=[["Products",stats.products],["Orders",stats.orders],["Customers",stats.customers],["In-stock variants",stats.stock]];
 const secondaryMetrics=[["Drafts",stats.drafts],["Pricing research",stats.benchmarks],["Unverified price holds",stats.held],["Active shipping zones",stats.shipping]];
 return <main className="admin-dashboard admin-overview">
  <section className="admin-overview-heading">
   <div><div className="admin-eyebrow">VÉNRO / STORE OVERVIEW</div><h1>Control room<span>.</span></h1><p>Your store at a glance. Review activity, resolve outstanding work and manage the storefront.</p></div>
   <Link className="admin-store-link" href="/" target="_blank" rel="noreferrer">View storefront <span>↗</span></Link>
  </section>

  <section className="admin-overview-kpis" aria-label="Store metrics">
   {primaryMetrics.map(([label,value],i)=><article className={i===0?"is-featured":""} key={label}><span>{label}</span><strong>{value}</strong><small>{i===0?"Catalogue":i===1?"All recorded orders":i===2?"Customer profiles":"Available stock"}</small></article>)}
  </section>

  {performance.length>0&&<AdminPerformanceChart data={performance}/>}

  <section className="admin-overview-section admin-attention">
   <div className="admin-section-heading"><div><div className="admin-eyebrow">ACTION CENTRE</div><h2>Needs your attention</h2></div><span className="admin-section-note">Live checks</span></div>
   <div className="admin-attention-list admin-individual-grid">
    {attention.map(item=><Link href={item.href} key={item.label} className="admin-attention-item"><span className={item.state==="clear"?"admin-state-dot is-clear":"admin-state-dot"} aria-hidden="true"/><span className="admin-attention-copy"><strong>{item.label}</strong><small>{item.detail}</small></span><strong className="admin-attention-value">{item.value}</strong><span className="admin-attention-arrow">↗</span></Link>)}
   </div>
  </section>

  <section className="admin-overview-section admin-health">
   <div className="admin-section-heading"><div><div className="admin-eyebrow">STORE READINESS</div><h2>Infrastructure & setup</h2></div><span className={connected?"admin-connection is-online":"admin-connection"}><i/> {connected?"Database connected":"Database unavailable"}</span></div>
   <div className="admin-health-grid admin-individual-grid">{readiness.map(([label,value])=>{const ready=value==="Connected"||value==="Configured";return <div className="admin-health-item" key={label}><span>{label}</span><strong className={ready?"is-ready":"is-pending"}>{value}</strong></div>})}</div>
   <p className="admin-health-note">Configuration alone does not confirm a successful live transaction. Keep checkout closed until product identity, individual pricing, stock, shipping and payment have been tested end to end.</p>
  </section>

  <section className="admin-overview-section admin-catalogue-health">
   <div className="admin-section-heading"><div><div className="admin-eyebrow">CATALOGUE HEALTH</div><h2>Operational snapshot</h2></div><Link href="/admin/products">Review catalogue ↗</Link></div>
   <div className="admin-secondary-metrics admin-individual-grid">{secondaryMetrics.map(([label,value])=><div key={label}><strong>{value}</strong><span>{label}</span></div>)}</div>
  </section>

  <section className="admin-overview-section admin-modules">
   <div className="admin-section-heading"><div><div className="admin-eyebrow">MANAGE YOUR STORE</div><h2>Workspace</h2></div><span className="admin-section-note">All modules</span></div>
   <div className="admin-workspace-grid">{moduleGroups.map(group=><section className="admin-workspace-group" key={group.label}><div className="admin-workspace-group-head"><span>{group.label}</span><small>{group.description}</small></div><div className="admin-workspace-links">{group.items.map(([name,description,href])=><Link className="admin-workspace-link" href={href} key={href}><span><strong>{name}</strong><small>{description}</small></span><i>↗</i></Link>)}</div></section>)}</div>
  </section>
  <p className="admin-dashboard-foot">Store figures are read from the connected database. Verify every operational requirement before opening checkout.</p>
 </main>;
}
