import SiteHeader from "@/components/site-header";
import Link from "next/link";
export default function NotFound(){return <><SiteHeader/><main className="shell section"><div className="eyebrow">VÉNRO / 404</div><h1 className="serif" style={{fontSize:"clamp(64px,12vw,140px)",fontWeight:400}}>Lost in<br/><i>the edit.</i></h1><p className="muted">This page isn't part of the collection.</p><Link className="cta" href="/shop">RETURN TO THE COLLECTION ↗</Link></main></>}
