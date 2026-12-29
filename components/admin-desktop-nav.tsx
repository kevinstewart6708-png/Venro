"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import ThemeToggle from "@/components/theme-toggle";
const groups=[
 {label:"WORKSPACE",items:[["Overview","/admin"],["Orders","/admin/orders"],["Support","/admin/support"]]},
 {label:"CATALOGUE",items:[["Products","/admin/products"],["Inventory","/admin/inventory"],["Media library","/admin/media"],["Stock alerts","/admin/stock-alerts"]]},
 {label:"CLIENTS",items:[["Customers","/admin/customers"],["Reviews","/admin/reviews"],["Loyalty","/admin/loyalty"]]},
 {label:"GROWTH",items:[["Discounts","/admin/discounts"],["Campaigns","/admin/campaigns"],["Analytics","/admin/analytics"]]},
 {label:"OPERATIONS",items:[["Payments","/admin/payments"],["Shipping","/admin/shipping"],["Staff & access","/admin/staff"],["Settings","/admin/settings"]]}
];
export default function AdminDesktopNav(){const pathname=usePathname();const active=(href:string)=>href==="/admin"?pathname==="/admin":pathname===href||pathname.startsWith(href+"/");return <aside className="venro-admin-nav" aria-label="Admin sections">{groups.map(group=><section className="venro-admin-nav-group" key={group.label}><p>{group.label}</p>{group.items.map(([label,href])=><Link href={href} key={href} aria-current={active(href)?"page":undefined} className={active(href)?"is-active":""}>{label}</Link>)}</section>)}<div className="venro-admin-nav-theme"><ThemeToggle/></div></aside>}
