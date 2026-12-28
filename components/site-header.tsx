import Link from "next/link";
import Image from "next/image";
import MobileNavigation from "@/components/mobile-navigation";
import CartIndicator from "@/components/cart-indicator";

export default function SiteHeader({contained=true}:{contained?:boolean}){
 return <header className={(contained?"shell ":"")+"nav mobile-nav-public"}>
  <Link href="/" className="brand-lockup" aria-label="VÉNRO home"><Image src="/brand/venro-chrome.svg" alt="VÉNRO" width={210} height={46} priority/></Link>
  <nav className="navlinks" aria-label="Main navigation">
   <Link href="/shop">SHOP</Link><Link href="/shop?sort=newest">NEW ARRIVALS</Link><Link href="/#collections">COLLECTIONS</Link><Link href="/shop?category=football">FOOTBALL</Link>
  </nav>
  <div className="navright"><Link href="/saved">SAVED</Link><Link href="/account">SIGN IN</Link><Link href="/account?register=1">REGISTER</Link><CartIndicator/></div>
  <div className="mobile-quick-links"><Link href="/shop">SHOP</Link><Link href="/account">ACCOUNT</Link><Link href="/cart">BAG</Link></div>
  <MobileNavigation/>
 </header>;
}
