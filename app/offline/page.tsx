import SiteHeader from "@/components/site-header";
import Link from "next/link";
export default function Offline(){return <><SiteHeader/><main className="shell section"><div className="eyebrow">VÉNRO / OFFLINE MODE</div><h1 className="serif" style={{fontSize:"clamp(58px,9vw,110px)",fontWeight:400}}>Connection<br/><i>paused.</i></h1><p className="muted" style={{maxWidth:440,lineHeight:1.9}}>Your connection is unavailable. Your private account, bag and checkout information are never stored in the public offline cache.</p><Link className="cta" href="/">TRY AGAIN ↗</Link></main></>}
