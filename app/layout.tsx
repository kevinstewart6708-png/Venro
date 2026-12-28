import type { Metadata,Viewport } from "next";
import { Bodoni_Moda, Manrope } from "next/font/google";
import PwaRegister from "@/components/pwa-register";
import "./globals.css";
const display = Bodoni_Moda({ subsets: ["latin"], variable: "--font-display" });
const sans = Manrope({ subsets: ["latin"], variable: "--font-sans" });
export const metadata: Metadata = {
  title: "VÉNRO — Beyond the Ordinary",
  description: "A new uniform for movement. Discover VÉNRO streetwear, football culture and performance essentials.",
  applicationName:"VÉNRO",
  manifest:"/manifest.webmanifest",
  icons:{icon:"/icons/venro-mark.svg",apple:"/icons/venro-mark.svg"},
  openGraph:{title:"VÉNRO — Beyond the Ordinary",description:"A new uniform for movement.",type:"website"}
};
export const viewport:Viewport={themeColor:"#080909",width:"device-width",initialScale:1};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className={`${display.variable} ${sans.variable}`}><PwaRegister/><div className="page-transition">{children}</div></body></html>;
}