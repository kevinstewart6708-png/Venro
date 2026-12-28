import SiteHeader from "@/components/site-header";
import Link from "next/link";
import Image from "next/image";
import ProductImage from "@/components/product-image";
import HorizontalProductRunway from "@/components/horizontal-product-runway";
import RunwayLookbook from "@/components/runway-lookbook";
import RecentlyViewed from "@/components/recently-viewed";
import {query} from "@/lib/db";

type Featured={id:string;name:string;slug:string;category:string|null;image_url:string|null;price_minor:string|null;currency:string;price_verified:boolean};
type Campaign={id:string;title:string;slug:string;eyebrow:string|null;body:string|null};
type CategoryVisual={id:string;name:string;slug:string;product_count:number;image_url:string};
type RunwayPiece={id:string;name:string;slug:string;category:string|null;image_url:string;variants:{id:string;size:string|null;color:string|null;stock_quantity:number;price_minor:string;currency:string}[]};
export const dynamic="force-dynamic";

export default async function Home(){
  let featured:Featured[]=[];
  let campaigns:Campaign[]=[];
  let categories:CategoryVisual[]=[];
  let runwayProducts:RunwayPiece[]=[];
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
  try{
    runwayProducts=await query<RunwayPiece>(`WITH eligible AS (
      SELECT p.id,p.name,p.slug,c.name AS category,im.secure_url AS image_url,
        CASE WHEN c.name IN ('Football Jerseys','Streetwear Apparel') THEN 'top'
             WHEN c.name IN ('Sportswear Bottoms','Bottoms') THEN 'bottom'
             WHEN c.name IN ('Sneakers','Slides','Football Boots') THEN 'footwear' END AS outfit_group,
        p.featured,p.created_at,
        json_agg(json_build_object('id',pv.id::text,'size',pv.size,'color',pv.color,'stock_quantity',pv.stock_quantity,'price_minor',pv.price_minor::text,'currency',pv.currency::text) ORDER BY pv.size NULLS LAST,pv.color NULLS LAST) AS variants
      FROM products p JOIN store_categories c ON c.id=p.category_id
      JOIN LATERAL(SELECT secure_url FROM product_images WHERE product_id=p.id ORDER BY is_primary DESC,sort_order LIMIT 1) im ON true
      JOIN product_variants pv ON pv.product_id=p.id AND pv.is_active=true AND pv.stock_quantity>0 AND pv.price_review_status='verified'
      WHERE p.status='active' AND p.identity_verified=true AND p.name NOT ILIKE 'SOURCE PHOTO%' AND im.secure_url IS NOT NULL AND btrim(im.secure_url)<>''
        AND c.name IN ('Football Jerseys','Streetwear Apparel','Sportswear Bottoms','Bottoms','Sneakers','Slides','Football Boots')
      GROUP BY p.id,p.name,p.slug,c.name,im.secure_url
    ), ranked AS (
      SELECT *,row_number() OVER(PARTITION BY outfit_group ORDER BY featured DESC,created_at DESC,name) AS group_rank FROM eligible
    )
    SELECT id,name,slug,category,image_url,variants FROM ranked WHERE group_rank<=6
    ORDER BY group_rank,CASE outfit_group WHEN 'top' THEN 1 WHEN 'bottom' THEN 2 ELSE 3 END`);
  }catch(error){console.error("VÉNRO runway catalogue query failed",error);}
  const hero=featured[0];
  const selected=featured.slice(1,8);
  return <main>
    <SiteHeader/>
    <RunwayLookbook products={runwayProducts}/>
    <section className="shell hero hero-editorial">
      <div className="hero-copy">
        <div className="eyebrow">VÉNRO — THE CURRENT COLLECTION</div>
        <h1>New season.<br/>New uniform.</h1>
        <p>Sport-inspired pieces, everyday streetwear and the details that make a look your own.</p>
        <div className="hero-actions"><Link className="cta" href="/shop">Explore the collection <span aria-hidden="true">↗</span></Link><Link className="hero-secondary-link" href="/shop?sort=newest">Discover new arrivals</Link></div>
      </div>
      <div className="hero-product-stage">
        {hero?<Link href={"/product/"+hero.slug} className="hero-product-link">
          <ProductImage src={hero.image_url} alt={hero.name} fill priority deliveryWidth={1400} sizes="(max-width:760px) 100vw, 52vw" style={{objectFit:"contain"}}/>
          <span className="hero-product-caption"><small>Featured piece</small><strong>{hero.name}</strong></span>
        </Link>:<div className="hero-product-empty"><Image src="/brand/venro-chrome.svg" alt="VÉNRO" width={250} height={55}/><span>Shop the collection</span></div>}
      </div>
    </section>
    <section className="shell home-assurance" aria-label="Shopping information">
      <Link href="/shipping-returns"><span>01</span><strong>Delivery & returns</strong><small>Know what to expect</small></Link>
      <Link href="/contact"><span>02</span><strong>Personal client care</strong><small>We're here to help</small></Link>
      <Link href="/shop"><span>03</span><strong>Direct checkout</strong><small>Choose from available payment options</small></Link>
    </section>
    {categories.length>0&&<section className="shell section category-section" id="collections">
      <div className="sectionhead">
        <div><div className="eyebrow">Explore VÉNRO</div><h2>Find your direction.</h2></div>
        <p>Browse the pieces by the way you move.</p>
      </div>
      <div className="category-visual-grid">{categories.map(item=><Link className="category-visual" href={"/shop?category="+encodeURIComponent(item.name)} key={item.id}>
        <div className="category-visual-image"><ProductImage src={item.image_url} alt={item.name+" collection"} fill deliveryWidth={1000} sizes="(max-width:760px) 48vw, 24vw" style={{objectFit:"cover"}}/></div>
        <div className="category-visual-shade"/>
        <div className="category-visual-copy"><small>{item.product_count} pieces</small><h3>{item.name}</h3><span>Explore collection</span></div>
      </Link>)}</div>
    </section>}
    {selected.length>0&&<HorizontalProductRunway products={selected}/>}
    {campaigns.length>0&&<section className="shell editorial-campaigns">
      <div className="editorial-campaign-head"><div><div className="eyebrow">Inside VÉNRO</div><h2>Stories in motion.</h2></div><span>Campaigns & perspectives</span></div>
      <div className="editorial-campaign-grid">{campaigns.map(c=><article key={c.id}>
        <div className="eyebrow">{c.eyebrow??"VÉNRO journal"}</div><h2>{c.title}</h2>{c.body&&<p>{c.body}</p>}<Link href={"/campaigns/"+c.slug}>Read the story</Link>
      </article>)}</div>
    </section>}
    <section className="shell home-brand-story" id="about">
      <div className="home-brand-story-heading"><div className="eyebrow">The VÉNRO point of view</div><h2>Sport is the starting point.<br/><em>Style makes it yours.</em></h2></div>
      <div className="home-brand-story-copy"><p>Rooted in the energy of sport and shaped by everyday expression, VÉNRO brings together streetwear, football culture and performance essentials.</p><Link href="/about" className="section-link">Discover the VÉNRO story <span aria-hidden="true">↗</span></Link></div>
    </section>
    <RecentlyViewed/>
    <footer className="shell footer">
      <Image src="/brand/venro-chrome.svg" alt="VÉNRO" width={170} height={38}/>
      <span>BEYOND THE ORDINARY © 2026</span>
      <span className="footer-links"><Link href="/shop">Shop</Link><Link href="/about">About VÉNRO</Link><Link href="/contact">Client care</Link><Link href="/shipping-returns">Delivery & returns</Link></span>
    </footer>
  </main>;
}
