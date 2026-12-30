import type {Metadata,Viewport} from "next";
import {Manrope,Instrument_Serif} from "next/font/google";

const manrope=Manrope({subsets:["latin"],variable:"--font-manrope",display:"swap"});
const instrumentSerif=Instrument_Serif({subsets:["latin"],weight:"400",variable:"--font-instrument-serif",display:"swap"});
import PwaRegister from "@/components/pwa-register";
import PwaLaunchScreen from "@/components/pwa-launch-screen";
import MobileAppBar from "@/components/mobile-app-bar";
import "./globals.css";

const siteUrl=process.env.NEXT_PUBLIC_SITE_URL;
export const metadata:Metadata={
 metadataBase:siteUrl?new URL(siteUrl):undefined,
 title:{default:"VÉNRO — Beyond the Ordinary",template:"%s | VÉNRO"},
 description:"A new uniform for movement. Discover VÉNRO streetwear, football culture and performance essentials.",
 applicationName:"VÉNRO",
 manifest:"/manifest.webmanifest",
 icons:{icon:"/icons/venro-mark.svg",apple:"/icons/venro-mark.svg"},
 alternates:{canonical:"/"},
 openGraph:{title:"VÉNRO — Beyond the Ordinary",description:"A new uniform for movement.",type:"website",siteName:"VÉNRO",locale:"en_NG"},
 twitter:{card:"summary_large_image",title:"VÉNRO — Beyond the Ordinary",description:"A new uniform for movement."},
};
export const viewport:Viewport={themeColor:"#080909",width:"device-width",initialScale:1,viewportFit:"cover"};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){
 return <html lang="en-NG" suppressHydrationWarning className={`${manrope.variable} ${instrumentSerif.variable}`}><head><script dangerouslySetInnerHTML={{__html:`try{const t=localStorage.getItem("venro-theme");document.documentElement.dataset.theme=t==="light"?"light":"dark";document.documentElement.style.colorScheme=t==="light"?"light":"dark";const standalone=window.matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;if(standalone){document.documentElement.classList.add("venro-standalone");if(!sessionStorage.getItem("venro-launch-seen")){document.documentElement.classList.add("venro-pwa-launch");sessionStorage.setItem("venro-launch-seen","1")}}}catch{document.documentElement.dataset.theme="dark"}`}}/><script dangerouslySetInnerHTML={{__html:`try{const n=performance.getEntriesByType("navigation")[0];if(n&&n.type==="reload"){document.documentElement.classList.add("venro-refreshing");window.addEventListener("load",()=>window.setTimeout(()=>document.documentElement.classList.remove("venro-refreshing"),650),{once:true})}}catch{}`}}/></head><body><PwaLaunchScreen/><PwaRegister/><div className="page-transition">{children}</div><MobileAppBar/></body></html>;
}
