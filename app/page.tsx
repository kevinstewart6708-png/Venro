import SiteHeader from "@/components/site-header";
import Link from "next/link";
import Image from "next/image";
import ProductImage from "@/components/product-image";
import RecentlyViewed from "@/components/recently-viewed";
import {query} from "@/lib/db";

type Featured={id:string;name:string;slug:string;category:string|null;image_url:string|null;price_minor:string|null;currency:string;price_verified:boolean};
type Campaign={id:string;title:string;slug:string;eyebrow:string|null;body:string|null};
const categories=[
  {title:"Streetwear",description:"Everyday pieces"},
  {title:"Football",description:"Football culture"},
  {title:"Performance",description:"Training and movement"}
];
export const dynamic="force-dynamic";

export default async function Home(){
  let featured:Featured[]=[];
  let campaigns:Campaign[]=[];
  try{
    featured=await query<Featured>(`SELECT p.id,p.name,p.slug,c.name category,im.secure_url image_url,v.price_minor::text,v.currency::text,COALESCE(v.price_review_status='verified',false) AS price_verified
      FROM products p
      LEFT JOIN store_categories c ON c.id=p.category_id
      LEFT JOIN LATERAL(SELECT secure_url FROM product_images WHERE product_id=p.id ORDER BY is_primary DESC,sort_order LIMIT 1) im ON true
      LEFT JOIN LATERAL(SELECT price_minor,currency,price_review_status FROM product_variants WHERE product_id=p.id AND is_active ORDER BY created_at LIMIT 1) v ON true
      WHERE p.status='active' AND p.name NOT ILIKE 'SOURCE PHOTO%' AND im.secure_url IS NOT NULL AND btrim(im.secure_url)<>''
      ORDER BY p.featured DESC,p.created_at DESC LIMIT 8`);
  }catch(error){console.error("VÉNRO homepage product query failed",error);}
  try{
    campaigns=await query<Campaign>(`SELECT id,title,slug,eyebrow,body FROM store_campaigns WHERE status='published' AND (starts_at IS NULL OR starts_at<=now()) AND (ends_at IS NULL OR ends_at>now()) ORDER BY created_at DESC LIMIT 3`);
  }catch(error){console.error("VÉNRO homepage campaign query failed",error);}
  const hero=featured[0];
  const selected=featured.slice(1,5);
  const money=(p:Featured)=>p.price_minor?new Intl.NumberFormat("en-NG",{style:"currency",currency:p.currency,maximumFractionDigits:0}).format(Number(p.price_minor)/100):"Price on request";
  return <main>
    <SiteHeader/>
    <section className="shell hero hero-editorial">
      <div className="hero-copy">
        <div className="eyebrow">VÉNRO / NEW COLLECTION</div>
        <h1>New season.<br/>New uniform.</h1>
        <p>Streetwear, football culture and performance essentials.</p>
        <Link className="cta" href="/shop">Shop the collection</Link>
      </div>
      <div className="hero-product-stage">
        {hero?<Link href={"/product/"+hero.slug} className="hero-product-link">
          <ProductImage src={hero.image_url} alt={hero.name} fill priority deliveryWidth={1400} sizes="(max-width:760px) 100vw, 52vw" style={{objectFit:"contain"}}/>
          <span className="hero-product-caption"><small>Featured piece</small><strong>{hero.name}</strong></span>
        </Link>:<div className="hero-product-empty"><Image src="/brand/venro-chrome.svg" alt="VÉNRO" width={250} height={55}/><span>Shop the collection</span></div>}
      </div>
    </section>
    {selected.length>0&&<section className="shell section featured-section" id="new-arrivals">
      <div className="sectionhead">
        <div><div className="eyebrow">SHOP VÉNRO</div><h2>New arrivals</h2></div>
        <Link href="/shop" className="section-link">View all products</Link>
      </div>
      <div className="featured-grid">{selected.map(p=><Link href={"/product/"+p.slug} className="featured-card" key={p.id}>
        <div className="featured-image"><ProductImage src={p.image_url} alt={p.name} fill deliveryWidth={760} sizes="(max-width:760px) 90vw, 25vw" style={{objectFit:"contain"}}/></div>
        <div className="featured-meta"><span>{p.category??"VÉNRO"}</span><span>{money(p)}</span></div>
        <h3>{p.name}</h3>
      </Link>)}</div>
    </section>}
    <section className="shell section category-section" id="collections">
      <div className="sectionhead">
        <div><div className="eyebrow">EXPLORE THE RANGE</div><h2>Shop by category</h2></div>
        <p>Find the pieces that fit your day.</p>
      </div>
      <div className="categories">{categories.map(item=><Link className="category" href="/shop" key={item.title}>
        <span>{item.description}</span><strong>{item.title}</strong><small>Shop now ↗</small>
      </Link>)}</div>
    </section>
    {campaigns.length>0&&<section className="shell editorial-campaigns">
      <div className="editorial-campaign-head"><div className="eyebrow">VÉNRO JOURNAL</div><span>STORIES & CAMPAIGNS</span></div>
      <div className="editorial-campaign-grid">{campaigns.map(c=><article key={c.id}>
        <div className="eyebrow">{c.eyebrow??"VÉNRO JOURNAL"}</div><h2>{c.title}</h2>{c.body&&<p>{c.body}</p>}<Link href={"/campaigns/"+c.slug}>Read the story ↗</Link>
      </article>)}</div>
    </section>}
    <section className="shell section manifesto" id="about">
      <div className="eyebrow">ABOUT VÉNRO</div>
      <h2>Made for sport.<br/>Worn every day.</h2>
      <p className="muted">VÉNRO brings together streetwear, football culture and performance clothing. Explore the collection and find your next everyday piece.</p>
      <Link href="/about" className="section-link">More about VÉNRO</Link>
    </section>
    <RecentlyViewed/>
    <footer className="shell footer">
      <Image src="/brand/venro-chrome.svg" alt="VÉNRO" width={170} height={38}/>
      <span>BEYOND THE ORDINARY © 2026</span>
      <span className="footer-links"><Link href="/about">About</Link><Link href="/contact">Contact</Link><Link href="/shipping-returns">Delivery & returns</Link></span>
    </footer>
  </main>;
}
