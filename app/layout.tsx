import type {Metadata,Viewport} from "next";
import {Bodoni_Moda,Manrope} from "next/font/google";
import PwaRegister from "@/components/pwa-register";
import "./globals.css";
const display=Bodoni_Moda({subsets:["latin"],variable:"--font-display",display:"swap"});
const sans=Manrope({subsets:["latin"],variable:"--font-sans",display:"swap"});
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
export const viewport:Viewport={themeColor:"#080909",width:"device-width",initialScale:1};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){
 return <html lang="en-NG"><body className={`${display.variable} ${sans.variable}`}><PwaRegister/><div className="page-transition">{children}</div></body></html>;
}
