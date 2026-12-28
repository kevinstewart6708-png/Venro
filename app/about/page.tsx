import SiteHeader from "@/components/site-header";
import Link from "next/link";
import Image from "next/image";

const imagery = {
  lagos: "https://images.unsplash.com/photo-1783379794536-861973f989cf?auto=format&fit=crop&fm=jpg&q=85&w=2200",
  editorial: "https://images.unsplash.com/photo-1771919383240-d0a30993fc38?auto=format&fit=crop&fm=jpg&q=85&w=1800",
  football: "https://images.unsplash.com/photo-1764697584394-8fd4ba8df0e5?auto=format&fit=crop&fm=jpg&q=85&w=1800",
  studio: "https://images.unsplash.com/photo-1766149756155-4a8122ad0732?auto=format&fit=crop&fm=jpg&q=85&w=1800",
  soccer: "https://images.pexels.com/photos/40016831/pexels-photo-40016831.jpeg?auto=compress&cs=tinysrgb&w=1800",
};

export default function About(){
 return <><SiteHeader/><main className="shell section venro-about">
  <section className="about-hero">
   <div className="about-hero-copy">
    <p className="about-eyebrow">VÉNRO — OUR POINT OF VIEW</p>
    <h1 className="serif about-title">Made for the<br/><i>way you move.</i></h1>
    <p className="about-lede">Sport is where the energy begins. Personal style is where it becomes yours.</p>
    <Link href="/shop" className="about-hero-link">EXPLORE THE COLLECTION <span>↗</span></Link>
   </div>
   <figure className="about-hero-image">
    <Image src={imagery.lagos} alt="Two people in coordinated contemporary tracksuits in an urban Lagos setting" fill priority unoptimized sizes="(max-width:760px) 100vw, 58vw" style={{objectFit:"cover",objectPosition:"center 42%"}}/>
    <figcaption><span>STYLE IN MOTION</span><span>LAGOS, NIGERIA</span></figcaption>
   </figure>
   <div className="about-hero-foot"><span>SPORT / CULTURE / EVERYDAY</span><span>BEYOND THE ORDINARY</span></div>
  </section>

  <section className="about-image-interlude" aria-label="VÉNRO visual direction">
   <figure className="about-image-tall">
    <Image src={imagery.editorial} alt="Contemporary black streetwear editorial portrait" fill unoptimized sizes="(max-width:760px) 100vw, 42vw" style={{objectFit:"cover",objectPosition:"center 35%"}}/>
    <figcaption>01 — PERSONAL EXPRESSION</figcaption>
   </figure>
   <div className="about-image-side">
    <p className="about-eyebrow">THE VÉNRO PERSPECTIVE</p>
    <h2 className="serif">More than<br/>what <i>you wear.</i></h2>
    <p>VÉNRO lives at the meeting point of sport, street culture and individual expression. We are drawn to the confidence of a match-day shirt, the ease of everyday essentials and the details that make a look feel unmistakably personal.</p>
    <p>Our approach is simple: bring together pieces with character, make discovering them feel considered, and give you room to make them your own. Not dressing by rules. Not chasing every moment. Finding your own way through it.</p>
    <Link href="/shop" className="about-inline-link">FIND YOUR NEXT PIECE <span>↗</span></Link>
   </div>
  </section>

  <section className="about-belief">
   <div className="about-belief-heading"><div><p className="about-eyebrow">WHAT GUIDES US</p><h2 className="serif">A point of view.<br/><i>Never a uniform.</i></h2></div><p className="about-belief-intro">A perspective shaped by movement, culture and the freedom to make it personal.</p></div>
   <div className="about-belief-grid">
    <article><span>01</span><h3>Individuality</h3><p>Your style should feel like you. We celebrate personal expression over prescribed looks.</p></article>
    <article><span>02</span><h3>Sporting spirit</h3><p>The energy, discipline and togetherness of sport continue to shape the way we see style.</p></article>
    <article><span>03</span><h3>Considered choice</h3><p>Every piece should have a reason to be there. Discover with intention and wear it your way.</p></article>
   </div>
  </section>

  <section className="about-visual-story">
   <div className="about-visual-story-copy"><p className="about-eyebrow">WHERE SPORT MEETS STYLE</p><h2 className="serif">From the pitch<br/>to <i>everywhere.</i></h2><p>Sport does not stay in one place. Its colours, silhouettes and spirit move into the streets, into everyday routines and into the way we show up.</p></div>
   <div className="about-visual-pair">
    <figure><Image src={imagery.football} alt="Football-inspired fashion portrait in warm outdoor light" fill unoptimized sizes="(max-width:760px) 100vw, 32vw" style={{objectFit:"cover",objectPosition:"center"}}/><figcaption>THE SPORTING SPIRIT</figcaption></figure>
    <figure><Image src={imagery.soccer} alt="Creative football fashion editorial with a player and ball" fill unoptimized sizes="(max-width:760px) 100vw, 32vw" style={{objectFit:"cover",objectPosition:"center 48%"}}/><figcaption>THE EVERYDAY EDIT</figcaption></figure>
   </div>
  </section>

  <section className="about-close">
   <div className="about-close-image"><Image src={imagery.studio} alt="Two models in contemporary streetwear under studio lighting" fill unoptimized sizes="(max-width:760px) 100vw, 55vw" style={{objectFit:"cover",objectPosition:"center 38%"}}/></div>
   <div className="about-close-copy"><p className="about-eyebrow">FIND YOUR VÉNRO</p><h2 className="serif">Your style.<br/><i>Your own terms.</i></h2><div className="about-close-actions"><Link href="/shop" className="about-shop-link">EXPLORE THE COLLECTION <span>↗</span></Link><Link href="/contact" className="about-contact-link">Have a question? Talk to us</Link></div></div>
  </section>
  <p className="about-image-credit">EDITORIAL IMAGERY: BEN IWARA, CHRISTIAN AGBEDE, SAMMY SWAE, GODSPOWER ABDULAHI / UNSPLASH · MERT COŞKUN / PEXELS</p>
 </main></>;
}
