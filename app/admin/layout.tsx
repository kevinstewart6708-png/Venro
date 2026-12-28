import Link from "next/link";
import {isAdmin} from "@/lib/auth";
import {redirect} from "next/navigation";
import AdminLogout from "@/components/admin-logout";

const links=[
  ["Overview","/admin"],["Products","/admin/products"],["Orders","/admin/orders"],
  ["Inventory","/admin/inventory"],["Media","/admin/media"],["Customers","/admin/customers"],
  ["Discounts","/admin/discounts"],["Campaigns","/admin/campaigns"],["Analytics","/admin/analytics"],
  ["Payments","/admin/payments"],["Shipping","/admin/shipping"],["Reviews","/admin/reviews"],
  ["Loyalty","/admin/loyalty"],["Stock alerts","/admin/stock-alerts"],["Settings","/admin/settings"],
  ["Staff","/admin/staff"]
];

export default async function AdminLayout({children}:{children:React.ReactNode}){
  if(!await isAdmin())redirect("/admin-login");
  return <div className="venro-admin">
    <style>{`
      .venro-admin{min-height:100vh;background:#090b09;color:#f0f0eb}
      .venro-admin-top{position:sticky;top:0;z-index:100;display:flex;align-items:center;justify-content:space-between;gap:18px;padding:14px clamp(16px,3vw,42px);border-bottom:1px solid rgba(220,226,222,.13);background:rgba(9,11,10,.76);-webkit-backdrop-filter:blur(26px) saturate(180%);backdrop-filter:blur(26px) saturate(180%)}
      .venro-admin-brand{font-size:17px;font-weight:800;letter-spacing:.22em;color:#f0f0eb;text-decoration:none}
      .venro-admin-topmeta{display:flex;align-items:center;gap:18px;color:#aeb4b0;font-size:9px;letter-spacing:.16em}
      .venro-admin-nav{position:sticky;top:54px;z-index:70;display:flex;gap:4px;overflow-x:auto;white-space:nowrap;padding:9px clamp(12px,3vw,42px);border-bottom:1px solid rgba(220,226,222,.12);background:rgba(15,18,17,.78);-webkit-backdrop-filter:blur(24px) saturate(170%);backdrop-filter:blur(24px) saturate(170%);scrollbar-width:thin}
      .venro-admin-nav a{padding:10px 12px;color:#aeb3aa;text-decoration:none;font-size:10px;letter-spacing:.08em;border:1px solid transparent;transition:color .2s,border-color .2s}
      .venro-admin-nav a:hover,.venro-admin-nav a:focus-visible{color:#f0f0eb;border-color:rgba(220,226,222,.28);outline:none}
      .venro-admin-mobile{display:none;position:relative}
      .venro-admin-menu-trigger{list-style:none;display:flex;align-items:center;gap:10px;min-height:42px;padding:0 13px;border:1px solid rgba(230,235,232,.2);border-radius:14px;color:#f0f0eb;background:linear-gradient(145deg,rgba(255,255,255,.15),rgba(255,255,255,.035) 55%,rgba(0,0,0,.12));box-shadow:inset 0 1px 0 rgba(255,255,255,.2),0 8px 22px rgba(0,0,0,.16);-webkit-backdrop-filter:blur(22px) saturate(190%);backdrop-filter:blur(22px) saturate(190%);cursor:pointer;font-size:9px;letter-spacing:.14em}
      .venro-admin-menu-trigger::-webkit-details-marker{display:none}
      .venro-admin-burger{display:grid;gap:5px;width:17px}
      .venro-admin-burger i{display:block;height:1.5px;width:17px;background:currentColor;border-radius:2px}
      .venro-admin-mobile[open] .venro-admin-burger i:first-child{transform:translateY(3.25px) rotate(45deg)}
      .venro-admin-mobile[open] .venro-admin-burger i:last-child{transform:translateY(-3.25px) rotate(-45deg)}
      .venro-admin-burger i{transition:transform .2s}
      .venro-admin-drawer{position:absolute;top:calc(100% + 12px);right:0;width:min(88vw,360px);max-height:min(72vh,680px);overflow-y:auto;padding:12px;border:1px solid rgba(230,235,232,.18);border-radius:20px;background:linear-gradient(145deg,rgba(255,255,255,.17),rgba(255,255,255,.045) 38%,transparent 70%),rgba(17,21,19,.88);box-shadow:0 24px 70px rgba(0,0,0,.48),inset 0 1px 0 rgba(255,255,255,.16);-webkit-backdrop-filter:blur(34px) saturate(190%);backdrop-filter:blur(34px) saturate(190%)}
      .venro-admin-drawer a{display:flex;align-items:center;min-height:46px;padding:0 13px;border-bottom:1px solid rgba(230,235,232,.09);color:#e8ebe7;text-decoration:none;font-size:11px;letter-spacing:.1em}
      .venro-admin-drawer a:last-child{border-bottom:0}
      .venro-admin-drawer a:hover,.venro-admin-drawer a:focus-visible{background:rgba(255,255,255,.07);color:#fff;outline:none}
      .venro-admin-content{min-width:0}
      .venro-admin-content main{min-height:calc(100vh - 108px)}
      @media(max-width:680px){
        .venro-admin-top{padding:11px 14px;gap:10px}
        .venro-admin-topmeta{gap:10px;font-size:8px}
        .venro-admin-topmeta>span{display:none}
        .venro-admin-mobile{display:block}
        .venro-admin-nav{display:none}
        .venro-admin-content main{min-height:calc(100vh - 64px)}
      }
      @media(prefers-reduced-transparency:reduce){
        .venro-admin-top,.venro-admin-nav,.venro-admin-menu-trigger,.venro-admin-drawer{-webkit-backdrop-filter:none;backdrop-filter:none}
        .venro-admin-top,.venro-admin-nav{background:#090b09}
        .venro-admin-menu-trigger,.venro-admin-drawer{background:#171b19}
      }
      @media(prefers-reduced-motion:reduce){.venro-admin-menu-trigger,.venro-admin-burger i,.venro-admin-nav a{transition:none}}
    `}</style>
    <header className="venro-admin-top">
      <Link href="/admin" className="venro-admin-brand">VÉNRO</Link>
      <div className="venro-admin-topmeta"><span>PRIVATE CONTROL ROOM</span><AdminLogout/></div>
      <details className="venro-admin-mobile">
        <summary className="venro-admin-menu-trigger" aria-label="Open admin navigation">
          <span className="venro-admin-burger" aria-hidden="true"><i/><i/></span>
          <span>MENU</span>
        </summary>
        <nav className="venro-admin-drawer" aria-label="Admin sections">
          {links.map(([label,href])=><Link href={href} key={href}>{label}</Link>)}
        </nav>
      </details>
    </header>
    <nav className="venro-admin-nav" aria-label="Admin sections">
      {links.map(([label,href])=><Link href={href} key={href}>{label}</Link>)}
    </nav>
    <div className="venro-admin-content">{children}</div>
  </div>;
}