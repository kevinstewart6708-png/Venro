import SiteHeader from "@/components/site-header";
import Link from "next/link";

export default function About(){
 return <><SiteHeader/><main className="shell section venro-about">
  <section className="about-hero">
   <p className="about-eyebrow">VÉNRO — OUR POINT OF VIEW</p>
   <h1 className="serif about-title">Made for the<br/><i>way you move.</i></h1>
   <p className="about-lede">Sport is where the energy begins. Personal style is where it becomes yours.</p>
   <div className="about-hero-foot"><span>SPORT / CULTURE / EVERYDAY</span><span>BEYOND THE ORDINARY</span></div>
  </section>
  <section className="about-story">
   <div className="about-story-label"><span>THE VÉNRO PERSPECTIVE</span></div>
   <div className="about-story-copy">
    <h2 className="serif">More than what<br/><i>you wear.</i></h2>
    <p>VÉNRO lives at the meeting point of sport, street culture and individual expression. We are drawn to the confidence of a match-day shirt, the ease of everyday essentials and the details that make a look feel unmistakably personal.</p>
    <p>Our approach is simple: bring together pieces with character, make discovering them feel considered, and give you room to make them your own. Not dressing by rules. Not chasing every moment. Finding your own way through it.</p>
   </div>
  </section>
  <section className="about-belief">
   <div className="about-belief-heading"><p className="about-eyebrow">WHAT GUIDES US</p><h2 className="serif">A point of view.<br/><i>Never a uniform.</i></h2></div>
   <div className="about-belief-grid">
    <article><span>01</span><h3>Individuality</h3><p>Your style should feel like you. We celebrate personal expression over prescribed looks.</p></article>
    <article><span>02</span><h3>Sporting spirit</h3><p>The energy, discipline and togetherness of sport continue to shape the way we see style.</p></article>
    <article><span>03</span><h3>Considered choice</h3><p>Every piece should have a reason to be there. Discover with intention and wear it your way.</p></article>
   </div>
  </section>
  <section className="about-close">
   <p className="about-eyebrow">FIND YOUR VÉNRO</p>
   <h2 className="serif">Your style.<br/><i>Your own terms.</i></h2>
   <div className="about-close-actions"><Link href="/shop" className="about-shop-link">EXPLORE THE COLLECTION <span>↗</span></Link><Link href="/contact" className="about-contact-link">Have a question? Talk to us</Link></div>
  </section>
 </main></>;
}
