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
      .venro-admin-top{position:sticky;top:0;z-index:80;display:flex;align-items:center;justify-content:space-between;gap:18px;padding:14px clamp(16px,3vw,42px);border-bottom:1px solid #303630;background:rgba(9,11,9,.88);backdrop-filter:blur(22px) saturate(160%)}
      .venro-admin-brand{font-size:17px;font-weight:800;letter-spacing:.22em;color:#f0f0eb;text-decoration:none}
      .venro-admin-topmeta{display:flex;align-items:center;gap:18px;color:#929590;font-size:9px;letter-spacing:.16em}
      .venro-admin-nav{position:sticky;top:54px;z-index:70;display:flex;gap:4px;overflow-x:auto;white-space:nowrap;padding:9px clamp(12px,3vw,42px);border-bottom:1px solid #252b25;background:rgba(13,16,13,.94);scrollbar-width:thin}
      .venro-admin-nav a{padding:10px 12px;color:#aeb3aa;text-decoration:none;font-size:10px;letter-spacing:.08em;border:1px solid transparent}
      .venro-admin-nav a:hover,.venro-admin-nav a:focus-visible{color:#c7ff36;border-color:#343d31;outline:none}
      .venro-admin-content{min-width:0}
      .venro-admin-content main{min-height:calc(100vh - 108px)}
      @media(max-width:680px){.venro-admin-top{padding:12px 16px}.venro-admin-topmeta{gap:10px;font-size:8px}.venro-admin-nav{top:48px;padding:7px 10px}.venro-admin-nav a{padding:10px;font-size:9px}}
      @media(prefers-reduced-transparency:reduce){.venro-admin-top,.venro-admin-nav{backdrop-filter:none;background:#090b09}}
    `}</style>
    <header className="venro-admin-top">
      <Link href="/admin" className="venro-admin-brand">VÉNRO</Link>
      <div className="venro-admin-topmeta"><span>PRIVATE CONTROL ROOM</span><AdminLogout/></div>
    </header>
    <nav className="venro-admin-nav" aria-label="Admin sections">
      {links.map(([label,href])=><Link href={href} key={href}>{label}</Link>)}
    </nav>
    <div className="venro-admin-content">{children}</div>
  </div>;
}