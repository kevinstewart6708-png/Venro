import Link from "next/link";
import Image from "next/image";
import MobileNavigation from "@/components/mobile-navigation";
import CartIndicator from "@/components/cart-indicator";
import { auth } from "@/lib/auth/server";
import AccountSignOut from "@/components/sign-out-button";
import ThemeToggle from "@/components/theme-toggle";
import SupportChatLauncher from "@/components/support-chat-launcher";

export default async function SiteHeader({contained=true}:{contained?:boolean}){
 let signedIn=false;
 try{const {data}=await auth.getSession();signedIn=Boolean(data?.user);}
 catch(error){console.error("VÉNRO header auth lookup failed; rendering public navigation",error);}
 return <header className={(contained?"shell ":"")+"nav mobile-nav-public"}>
  <Link href="/" className="brand-lockup" aria-label="VÉNRO home"><Image src="/brand/venro-chrome.svg" alt="VÉNRO" width={210} height={46} priority/></Link>
  <nav className="navlinks" aria-label="Main navigation">
   <Link href="/shop">Shop</Link><Link href="/shop?sort=newest">New arrivals</Link><Link href="/#collections">Collections</Link><Link href="/shop?category=football">Football</Link>
  </nav>
  <div className="navright"><ThemeToggle/><Link href="/saved">Saved</Link>{signedIn?<><Link href="/account">Account</Link><AccountSignOut/></>:<><Link href="/account">Sign in</Link><Link href="/account?register=1">Register</Link></>}<CartIndicator/></div>
  <div className="mobile-quick-links"><Link href="/shop">SHOP</Link><Link href={signedIn?"/account":"/account"}>{signedIn?"ACCOUNT":"ACCOUNT"}</Link><Link href="/cart">BAG</Link></div>
  <MobileNavigation signedIn={signedIn}/><SupportChatLauncher signedIn={signedIn}/>
 </header>;
}
