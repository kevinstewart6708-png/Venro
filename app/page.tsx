import SiteHeader from "@/components/site-header";
import Link from "next/link";
import Image from "next/image";
import ProductImage from "@/components/product-image";
import BrandWorldScene from "@/components/brand-world-scene";
import HorizontalProductRunway from "@/components/horizontal-product-runway";
import RecentlyViewed from "@/components/recently-viewed";
import {query} from "@/lib/db";

type Featured={id:string;name:string;slug:string;category:string|null;image_url:string|null;price_minor:string|null;currency:string;price_verified:boolean};
type Campaign={id:string;title:string;slug:string;eyebrow:string|null;body:string|null};
type CategoryVisual={id:string;name:string;slug:string;product_count:number;image_url:string};
export const dynamic="force-dynamic";

export default async function Home(){
  let featured:Featured[]=[];
  let campaigns:Campaign[]=[];
  let categories:CategoryVisual[]=[];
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
  try{
    categories=await query<CategoryVisual>(`SELECT c.id,c.name,c.slug,COUNT(DISTINCT p.id)::int AS product_count,visual.secure_url AS image_url
      FROM store_categories c
      LEFT JOIN products p ON p.category_id=c.id AND p.status='active' AND p.name NOT ILIKE 'SOURCE PHOTO%'
      JOIN LATERAL(
        SELECT pi.secure_url
        FROM products p2
        JOIN product_images pi ON pi.product_id=p2.id
        WHERE p2.category_id=c.id AND p2.status='active' AND p2.name NOT ILIKE 'SOURCE PHOTO%'
        ORDER BY pi.is_primary DESC,pi.sort_order ASC
        LIMIT 1
      ) visual ON true
      WHERE c.is_active=true
      GROUP BY c.id,c.name,c.slug,c.sort_order,visual.secure_url
      ORDER BY product_count DESC,c.sort_order ASC
      LIMIT 4`);
  }catch(error){console.error("VÉNRO homepage category query failed",error);}
  const hero=featured[0];
  const selected=featured.slice(1,8);
  return <main>
    <SiteHeader/>
    <section className="shell brand-world">
      <div className="brand-world-copy">
        <div className="eyebrow">The VÉNRO object study</div>
        <h2>One wardrobe.<br/>Many disciplines.</h2>
        <p>Streetwear, football and performance, brought together in one considered collection.</p>
        <Link className="section-link" href="/shop">Explore the collection</Link>
      </div>
      <BrandWorldScene/>
      <div className="brand-world-caption" aria-hidden="true">VÉNRO / FORM IN MOTION</div>
    </section>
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
    {selected.length>0&&<HorizontalProductRunway products={selected}/>}
    <section className="shell brand-world">
      <div className="brand-world-copy">
        <div className="eyebrow">The VÉNRO object study</div>
        <h2>One wardrobe.<br/>Many disciplines.</h2>
        <p>Streetwear, football and performance, brought together in one considered collection.</p>
        <Link className="section-link" href="/shop">Explore the collection</Link>
      </div>
      <BrandWorldScene/>
      <div className="brand-world-caption" aria-hidden="true">VÉNRO / FORM IN MOTION</div>
    </section>
    {categories.length>0&&<section className="shell section category-section" id="collections">
      <div className="sectionhead">
        <div><div className="eyebrow">Shop the range</div><h2>Choose your category</h2></div>
        <p>Start with the collection you came for.</p>
      </div>
      <div className="category-visual-grid">{categories.map(item=><Link className="category-visual" href={"/shop?category="+encodeURIComponent(item.name)} key={item.id}>
        <div className="category-visual-image"><ProductImage src={item.image_url} alt={item.name+" collection"} fill deliveryWidth={1000} sizes="(max-width:760px) 48vw, 24vw" style={{objectFit:"cover"}}/></div>
        <div className="category-visual-shade"/>
        <div className="category-visual-copy"><small>{item.product_count} pieces</small><h3>{item.name}</h3><span>Explore collection</span></div>
      </Link>)}</div>
    </section>}
    {campaigns.length>0&&<section className="shell editorial-campaigns">
      <div className="editorial-campaign-head"><div className="eyebrow">VÉNRO journal</div><span>Stories & campaigns</span></div>
      <div className="editorial-campaign-grid">{campaigns.map(c=><article key={c.id}>
        <div className="eyebrow">{c.eyebrow??"VÉNRO journal"}</div><h2>{c.title}</h2>{c.body&&<p>{c.body}</p>}<Link href={"/campaigns/"+c.slug}>Read the story</Link>
      </article>)}</div>
    </section>}
    <section className="shell section manifesto" id="about">
      <div className="eyebrow">About VÉNRO</div>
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
