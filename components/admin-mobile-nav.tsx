"use client";

import {useState} from "react";
import {usePathname} from "next/navigation";
import Link from "next/link";
import ThemeToggle from "@/components/theme-toggle";

const links=[
  ["Overview","/admin"],["Products","/admin/products"],["Orders","/admin/orders"],["Support","/admin/support"],
  ["Inventory","/admin/inventory"],["Media","/admin/media"],["Customers","/admin/customers"],
  ["Discounts","/admin/discounts"],["Campaigns","/admin/campaigns"],["Analytics","/admin/analytics"],
  ["Payments","/admin/payments"],["Shipping","/admin/shipping"],["Reviews","/admin/reviews"],
  ["Loyalty","/admin/loyalty"],["Stock alerts","/admin/stock-alerts"],["Settings","/admin/settings"],
  ["Staff","/admin/staff"]
];

export default function AdminMobileNav(){
  const [open,setOpen]=useState(false);
  const pathname=usePathname();
  const active=(href:string)=>href==="/admin"?pathname==="/admin":pathname===href||pathname.startsWith(href+"/");
  return <>
    <button type="button" className="venro-admin-menu-trigger" aria-label={open?"Close admin navigation":"Open admin navigation"} aria-expanded={open} aria-controls="venro-admin-drawer" onClick={()=>setOpen(v=>!v)}>
      <span className={open?"venro-admin-burger is-open":"venro-admin-burger"} aria-hidden="true"><i/><i/></span>
      <span>{open?"CLOSE":"MENU"}</span>
    </button>
    {open&&<div className="venro-admin-menu-layer">
      <button type="button" className="venro-admin-menu-backdrop" aria-label="Close navigation" onClick={()=>setOpen(false)}/>
      <nav id="venro-admin-drawer" className="venro-admin-drawer" aria-label="Admin sections">
        <div className="venro-admin-drawer-head"><span>CONTROL ROOM</span><button type="button" onClick={()=>setOpen(false)} aria-label="Close menu">×</button></div>
        {links.map(([label,href])=><Link href={href} key={href} onClick={()=>setOpen(false)} aria-current={active(href)?"page":undefined} className={active(href)?"is-active":""}>{label}<span aria-hidden="true">↗</span></Link>)}\n        <div className="venro-admin-drawer-theme"><ThemeToggle/></div>
      </nav>
    </div>}
  </>;
}
