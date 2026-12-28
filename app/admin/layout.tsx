import Link from "next/link";
import Image from "next/image";
import {isAdmin} from "@/lib/auth";
import {redirect} from "next/navigation";
import AdminLogout from "@/components/admin-logout";
import AdminMobileNav from "@/components/admin-mobile-nav";
import ThemeToggle from "@/components/theme-toggle";

const linkGroups=[
 {label:"WORKSPACE",items:[["Overview","/admin"],["Orders","/admin/orders"],["Support","/admin/support"]]},
 {label:"CATALOGUE",items:[["Products","/admin/products"],["Inventory","/admin/inventory"],["Media library","/admin/media"],["Stock alerts","/admin/stock-alerts"]]},
 {label:"CLIENTS",items:[["Customers","/admin/customers"],["Reviews","/admin/reviews"],["Loyalty","/admin/loyalty"]]},
 {label:"GROWTH",items:[["Discounts","/admin/discounts"],["Campaigns","/admin/campaigns"],["Analytics","/admin/analytics"]]},
 {label:"OPERATIONS",items:[["Payments","/admin/payments"],["Shipping","/admin/shipping"],["Staff & access","/admin/staff"],["Settings","/admin/settings"]]}
];

export default async function AdminLayout({children}:{children:React.ReactNode}){
  if(!await isAdmin())redirect("/admin-login");
  return <div className="venro-admin">
    <style>{`
      .venro-admin{min-height:100vh;background:#090b09;color:#f0f0eb}
      .venro-admin-top{position:sticky;top:12px;z-index:100;display:flex;align-items:center;justify-content:space-between;gap:18px;width:min(1320px,calc(100% - 64px));height:76px;min-height:76px;margin:12px auto 18px;padding:0 22px;border:1px solid rgba(226,232,228,.18);border-radius:20px;background:color-mix(in srgb,#101412 78%,transparent);box-shadow:0 14px 38px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.08);-webkit-backdrop-filter:blur(22px) saturate(165%);backdrop-filter:blur(22px) saturate(165%)}
      .venro-admin-brand{display:inline-flex;align-items:center;width:210px;height:46px;flex:0 0 auto;text-decoration:none}
      .venro-admin-brand img{display:block;width:100%;height:auto;object-fit:contain}
      .venro-admin-topmeta{display:flex;align-items:center;gap:18px;color:#aeb4b0;font-size:9px;letter-spacing:.16em}
      .venro-admin-nav{position:sticky;top:100px;z-index:70;display:flex;gap:4px;overflow-x:auto;white-space:nowrap;padding:9px clamp(12px,3vw,42px);border-bottom:1px solid rgba(220,226,222,.12);background:rgba(15,18,17,.78);-webkit-backdrop-filter:blur(24px) saturate(170%);backdrop-filter:blur(24px) saturate(170%);scrollbar-width:thin}
      .venro-admin-nav a{padding:10px 12px;color:#aeb3aa;text-decoration:none;font-size:10px;letter-spacing:.08em;border:1px solid transparent;transition:color .2s,border-color .2s}
      .venro-admin-nav-theme{display:flex;align-items:center;margin-left:auto;padding-left:12px;flex:0 0 auto}.venro-admin-nav-theme .theme-toggle{white-space:nowrap}.venro-admin-drawer-theme{display:flex;align-items:center;padding:18px 12px 8px;border-top:1px solid rgba(230,235,232,.12)}.venro-admin-drawer-theme .theme-toggle{min-height:42px}\n      .venro-admin-nav a:hover,.venro-admin-nav a:focus-visible{color:#f0f0eb;border-color:rgba(220,226,222,.28);outline:none}
      .venro-admin-mobile{display:none;position:relative}
      .venro-admin-menu-trigger{list-style:none;display:flex;align-items:center;gap:10px;min-height:42px;padding:0 13px;border:1px solid rgba(230,235,232,.2);border-radius:14px;color:#f0f0eb;background:linear-gradient(145deg,rgba(255,255,255,.15),rgba(255,255,255,.035) 55%,rgba(0,0,0,.12));box-shadow:inset 0 1px 0 rgba(255,255,255,.2),0 8px 22px rgba(0,0,0,.16);-webkit-backdrop-filter:blur(22px) saturate(190%);backdrop-filter:blur(22px) saturate(190%);cursor:pointer;font-size:9px;letter-spacing:.14em}
      .venro-admin-menu-trigger::-webkit-details-marker{display:none}
      .venro-admin-burger{display:grid;gap:5px;width:17px}
      .venro-admin-burger i{display:block;height:1.5px;width:17px;background:currentColor;border-radius:2px}
      .venro-admin-mobile[open] .venro-admin-burger i:first-child{transform:translateY(3.25px) rotate(45deg)}
      .venro-admin-mobile[open] .venro-admin-burger i:last-child{transform:translateY(-3.25px) rotate(-45deg)}
      .venro-admin-burger i{transition:transform .2s}
      .venro-admin-menu-layer{position:fixed;inset:0;z-index:10000}
      .venro-admin-menu-backdrop{position:absolute;inset:0;width:100%;height:100%;border:0;background:rgba(4,6,5,.48);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}
      .venro-admin-drawer{position:absolute;top:0;right:0;width:min(88vw,390px);height:100%;height:100dvh;overflow-y:auto;padding:calc(18px + env(safe-area-inset-top)) 16px calc(22px + env(safe-area-inset-bottom));border-left:1px solid rgba(230,235,232,.2);background:linear-gradient(145deg,rgba(255,255,255,.19),rgba(255,255,255,.055) 38%,transparent 70%),rgba(17,21,19,.88);box-shadow:-24px 0 70px rgba(0,0,0,.48),inset 1px 0 0 rgba(255,255,255,.16);-webkit-backdrop-filter:blur(36px) saturate(195%);backdrop-filter:blur(36px) saturate(195%)}
      .venro-admin-drawer-head{display:flex;align-items:center;justify-content:space-between;padding:4px 8px 18px;color:#aeb4b0;font-size:9px;letter-spacing:.2em}
      .venro-admin-drawer-head button{width:34px;height:34px;border:1px solid rgba(230,235,232,.18);border-radius:50%;background:rgba(255,255,255,.07);color:#f0f0eb;font-size:23px;line-height:1}

      .venro-admin-drawer a{display:flex;align-items:center;min-height:46px;padding:0 13px;border-bottom:1px solid rgba(230,235,232,.09);color:#e8ebe7;text-decoration:none;font-size:11px;letter-spacing:.1em}
      .venro-admin-drawer a:last-child{border-bottom:0}
      .venro-admin-drawer a span{margin-left:auto;color:#9ca5a0}
      .venro-admin-drawer a:hover,.venro-admin-drawer a:focus-visible{background:rgba(255,255,255,.07);color:#fff;outline:none}
      .venro-admin-content{min-width:0}
      .venro-admin-content main{min-height:calc(100vh - 108px)}
      @media(max-width:680px){
        .venro-admin-top{width:calc(100% - 36px);height:68px;min-height:68px;margin:10px auto 16px;padding:0 14px;gap:12px;border-radius:20px}
        .venro-admin-brand{width:164px;height:38px}
        .venro-admin-topmeta{gap:10px;font-size:8px}
        .venro-admin-topmeta>span{display:none}
        .venro-admin-mobile{display:flex;align-items:center}
        .venro-admin-nav{display:none}
        .venro-admin-content main{min-height:calc(100vh - 64px)}
      }
      /* Admin-wide responsive surfaces and neutral VÉNRO colour system. */
      .venro-admin{--admin-accent:#c5ccca;--admin-line:rgba(226,232,228,.15);--admin-glass:rgba(25,30,28,.68);--admin-page:#090b09;--admin-text:#f0f0eb;--admin-muted:#929590;overflow-x:clip}
      .admin-dashboard{min-height:100vh;background:var(--admin-page);color:var(--admin-text);padding:32px clamp(16px,4vw,64px)}
      .admin-dashboard-intro{padding:55px 0 30px}.admin-eyebrow{font-size:10px;letter-spacing:.22em;color:var(--admin-accent)}
      .admin-dashboard-intro h1{font-family:var(--font-display);font-size:clamp(48px,7vw,88px);font-weight:400;margin:12px 0}
      .admin-dashboard-intro>p,.admin-dashboard-foot{color:var(--admin-muted);max-width:600px;line-height:1.8;font-size:13px}
      .admin-dashboard-metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:32px}
      .admin-dashboard-metrics article,.admin-readiness,.admin-module-grid>a{border:1px solid var(--admin-line);background:var(--admin-glass);box-shadow:inset 0 1px 0 rgba(255,255,255,.06)}
      .admin-dashboard-metrics article{padding:18px;min-width:0}.admin-dashboard-metrics small,.admin-readiness-grid small{display:block;color:var(--admin-muted);font-size:9px;letter-spacing:.16em}
      .admin-dashboard-metrics strong{display:block;font-family:var(--font-display);font-size:36px;font-weight:400;margin-top:8px}
      .admin-readiness{padding:22px;margin-bottom:34px}.admin-readiness h2{font-family:var(--font-display);font-size:32px;font-weight:400;margin:10px 0 18px}
      .admin-readiness-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px}
      .admin-readiness-grid>div{border-top:1px solid var(--admin-line);padding-top:12px}.admin-readiness-grid strong{display:block;font-size:11px;margin-top:7px}.admin-readiness-grid .is-ready{color:var(--admin-accent)}.admin-readiness-grid .is-pending{color:#c58a54}
      .admin-readiness>p{font-size:11px;color:var(--admin-muted);line-height:1.7;margin:18px 0 0}
      .admin-module-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:12px}
      .admin-module-grid>a{min-height:142px;padding:22px;display:flex;flex-direction:column;justify-content:space-between;text-decoration:none;color:var(--admin-text);transition:transform .2s,border-color .2s}
      .admin-module-grid>a:hover{transform:translateY(-2px);border-color:var(--admin-accent)}
      .admin-module-grid>a>div{display:flex;justify-content:space-between;color:var(--admin-accent);font-size:10px;letter-spacing:.16em}
      .admin-module-grid h2{font-family:var(--font-display);font-weight:400;font-size:27px;margin:18px 0 5px}
      .admin-module-grid p{font-size:11px;color:var(--admin-muted);margin:0;line-height:1.6}
      .admin-dashboard-foot{margin-top:34px;font-size:10px;letter-spacing:.08em}
      .admin-list-toolbar{display:flex;align-items:end;gap:12px;flex-wrap:wrap;padding:16px;margin:18px 0;border:1px solid var(--admin-line);background:var(--admin-glass)}
      .admin-list-toolbar label{display:grid;gap:7px;min-width:min(100%,220px);color:var(--admin-muted);font-size:9px;letter-spacing:.14em}
      .admin-list-toolbar input,.admin-list-toolbar select{min-height:42px;min-width:0;padding:9px 12px;border:1px solid var(--admin-line);border-radius:0;background:rgba(255,255,255,.04);color:var(--admin-text);font:inherit;font-size:13px;letter-spacing:normal}
      .admin-list-toolbar>span{margin-left:auto;color:var(--admin-muted);font-size:9px;letter-spacing:.12em}
      .admin-orders button,.admin-inventory button{min-height:38px;padding:8px 12px;border:1px solid var(--admin-line);background:var(--admin-accent);color:#111!important;font-size:9px;font-weight:700;letter-spacing:.1em}
      .admin-orders button:disabled,.admin-inventory button:disabled{opacity:.4;cursor:not-allowed}
      .admin-orders td select{min-height:36px;padding:7px;border:1px solid var(--admin-line);background:var(--admin-glass);color:var(--admin-text)}
      .admin-orders td small{display:block;margin-top:5px;color:var(--admin-muted);font-size:10px}
      .admin-pagination{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:18px 4px;color:var(--admin-muted);font-size:9px;letter-spacing:.13em}
      .admin-pagination>div{display:flex;gap:8px}
      .admin-pagination a{display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:0 14px;border:1px solid var(--admin-line);color:var(--admin-text);text-decoration:none}
      .admin-pagination a:hover{border-color:var(--admin-accent);color:var(--admin-accent)}
      @media(max-width:420px){.admin-pagination{align-items:flex-start;flex-direction:column}.admin-pagination>div{width:100%}.admin-pagination a{flex:1}}
      @media(max-width:680px){.admin-dashboard{padding:24px 16px}.admin-dashboard-intro{padding:34px 0 22px}.admin-dashboard-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}.admin-list-toolbar{align-items:stretch}.admin-list-toolbar label{width:100%;min-width:0}.admin-list-toolbar>span{margin:0}}
      @media(max-width:390px){.admin-dashboard-metrics{grid-template-columns:1fr}}
      .venro-admin :is(a,button,[role="button"]):hover,.venro-admin :is(a,button,[role="button"]):focus-visible{color:#f3f5f3!important}
      .venro-admin :is(a,button,[role="button"]):focus-visible{outline-color:rgba(220,228,223,.65)}
      .venro-admin [style*="c7ff36"],.venro-admin [style*="lime"],.venro-admin [style*="84cc16"]{color:#d7ddda!important;border-color:rgba(220,228,223,.45)!important;background-color:rgba(220,228,223,.08)!important}
      .venro-admin :is(input,select,textarea){max-width:100%;min-width:0}
      .venro-admin :is(img,video,canvas,svg){max-width:100%}
      .venro-admin :is(.admin-table,.table-wrap,.admin-table-wrap){display:block;max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch}
      .venro-admin .admin-table{min-width:640px}
      .venro-admin :is(.admin-metrics,.admin-grid,.admin-dashboard-grid,.admin-stats-grid){grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr))}
      .venro-admin :is(.admin-card,.admin-panel,.admin-metrics article,.admin-review-list article,.admin-settings-list article){background:linear-gradient(145deg,rgba(255,255,255,.055),transparent 42%),rgba(24,29,27,.68);border-color:var(--admin-line);box-shadow:inset 0 1px 0 rgba(255,255,255,.07),0 14px 36px rgba(0,0,0,.12);-webkit-backdrop-filter:blur(18px) saturate(150%);backdrop-filter:blur(18px) saturate(150%)}
      .venro-admin :is(main,section,article,form){min-width:0}
      .venro-admin-content{width:100%;max-width:100%;overflow-x:clip}
      .venro-admin-content main{width:100%;max-width:100%;padding-left:clamp(16px,3vw,42px);padding-right:clamp(16px,3vw,42px)}
      .venro-admin-menu-trigger{display:flex!important;align-items:center;justify-content:center;gap:0;width:42px;min-width:42px;height:42px;min-height:42px;padding:0;border:1px solid rgba(230,235,232,.25);border-radius:12px;color:#f0f0eb!important;background:linear-gradient(145deg,rgba(255,255,255,.15),rgba(255,255,255,.035))!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 5px 16px rgba(0,0,0,.16);-webkit-backdrop-filter:blur(18px) saturate(170%);backdrop-filter:blur(18px) saturate(170%);font-size:0;cursor:pointer}
      .venro-admin-burger{display:grid;gap:5px;width:16px;flex:none}
      .venro-admin-burger i{display:block;width:16px;height:1.5px;border-radius:2px;background:#f0f0eb}
      .venro-admin-burger.is-open i:first-child{transform:translateY(3.5px) rotate(45deg)}
      .venro-admin-burger.is-open i:last-child{transform:translateY(-3.5px) rotate(-45deg)}
      @media(max-width:680px){
        .venro-admin-top{display:grid;grid-template-columns:1fr auto auto;align-items:center}
        .venro-admin-content main{padding-left:16px;padding-right:16px}
        .venro-admin-top{width:calc(100% - 36px);height:68px;min-height:68px;margin:10px auto 16px;padding:0 14px;border-radius:20px}
        .venro-admin-content :is(h1,h2){overflow-wrap:anywhere}
        .venro-admin-content :is(.admin-metrics,.admin-grid,.admin-dashboard-grid,.admin-stats-grid){grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
        .venro-admin-content :is(.admin-metrics article,.admin-card,.admin-panel){padding:14px;min-width:0}
        .venro-admin-content :is(.admin-actions,.admin-toolbar,.admin-review-actions){display:flex;flex-wrap:wrap;gap:9px}
        .venro-admin-content :is(form,.admin-edit-form){width:100%;max-width:100%}
        .venro-admin-content :is(input,select,textarea,button){font-size:16px}
        .venro-admin-content :is(.admin-settings-list article){align-items:flex-start}
      }
      @media(max-width:390px){
        .venro-admin-content :is(.admin-metrics,.admin-grid,.admin-dashboard-grid,.admin-stats-grid){grid-template-columns:minmax(0,1fr)}
        .venro-admin-top{width:calc(100% - 20px);padding-left:12px;padding-right:12px;border-radius:20px}
        .venro-admin-menu-trigger{width:42px;min-width:42px;height:42px;padding:0}
      }
      /* Admin light theme: retain the same floating glass geometry with a complete readable light palette. */
      :root[data-theme="light"] .venro-admin{background:#f2f4f1!important;color:#171c19!important;--admin-line:rgba(25,35,28,.14);--admin-glass:rgba(255,255,255,.76);--admin-page:#f2f4f1;--admin-text:#171c19;--admin-muted:#59645d;--admin-accent:#39433d}
      :root[data-theme="light"] .venro-admin-top{background:rgba(250,252,249,.78);border-color:rgba(30,42,34,.15);box-shadow:0 14px 38px rgba(30,42,34,.10),inset 0 1px 0 rgba(255,255,255,.95);color:#171c19}
      :root[data-theme="light"] .venro-admin-topmeta{color:#59645d}
      :root[data-theme="light"] .venro-admin-nav{background:rgba(248,250,247,.82);border-color:rgba(30,42,34,.13)}
      :root[data-theme="light"] .venro-admin-nav a{color:#59645d}
      :root[data-theme="light"] .venro-admin-nav a:hover,:root[data-theme="light"] .venro-admin-nav a:focus-visible{color:#111713!important;border-color:rgba(30,42,34,.22)}
      :root[data-theme="light"] .venro-admin-menu-trigger{color:#171c19!important;background:linear-gradient(145deg,rgba(255,255,255,.95),rgba(235,240,235,.82))!important;border-color:rgba(30,42,34,.18);box-shadow:inset 0 1px 0 #fff,0 8px 22px rgba(30,42,34,.10)}
      :root[data-theme="light"] .venro-admin-burger i{background:#171c19}
      :root[data-theme="light"] .venro-admin-menu-backdrop{background:rgba(27,35,29,.18)}
      :root[data-theme="light"] .venro-admin-drawer{background:linear-gradient(145deg,rgba(255,255,255,.94),rgba(245,248,244,.84) 38%,rgba(232,238,232,.9) 70%);border-color:rgba(30,42,34,.16);box-shadow:-24px 0 70px rgba(30,42,34,.14),inset 1px 0 0 #fff}
      :root[data-theme="light"] .venro-admin-drawer-theme{border-color:rgba(30,42,34,.14)}\n      :root[data-theme="light"] .venro-admin-drawer-head{color:#59645d}
      :root[data-theme="light"] .venro-admin-drawer-head button{color:#171c19;background:rgba(255,255,255,.72);border-color:rgba(30,42,34,.15)}
      :root[data-theme="light"] .venro-admin-drawer a{color:#252d27;border-color:rgba(30,42,34,.12)}
      :root[data-theme="light"] .venro-admin-drawer a span{color:#69736c}
      :root[data-theme="light"] .venro-admin-drawer a:hover,:root[data-theme="light"] .venro-admin-drawer a:focus-visible{color:#111713;background:rgba(255,255,255,.7)}
      :root[data-theme="light"] .venro-admin-content{color:#171c19}
      :root[data-theme="light"] .venro-admin :is(a,button,[role="button"]):hover,:root[data-theme="light"] .venro-admin :is(a,button,[role="button"]):focus-visible{color:#171c19!important}
      :root[data-theme="light"] .venro-admin-content main[style*="#090b09"]{background:#f2f4f1!important;color:#171c19!important}
      :root[data-theme="light"] .venro-admin-content main[style*="#090b09"] [style*="#c7ff36"]{color:#39433d!important}
      :root[data-theme="light"] .venro-admin-content main[style*="#090b09"] [style*="#f0f0eb"]{color:#171c19!important}
      :root[data-theme="light"] .venro-admin-content main[style*="#090b09"] [style*="#929590"]{color:#59645d!important}
      :root[data-theme="light"] .venro-admin-content main[style*="#090b09"] [style*="#303630"]{border-color:rgba(30,42,34,.16)!important}
      :root[data-theme="light"] .venro-admin-content main[style*="#090b09"] [style*="#101410"]{background:rgba(255,255,255,.72)!important}
      :root[data-theme="light"] .admin-module-grid>a{background:rgba(255,255,255,.76)}
      :root[data-theme="light"] .admin-list-toolbar{background:rgba(255,255,255,.76)}
      :root[data-theme="light"] .admin-list-toolbar input,:root[data-theme="light"] .admin-list-toolbar select{background:#fff;color:#171c19}
      :root[data-theme="light"] .venro-admin-content :is(.admin-card,.admin-panel,.admin-metrics article,.admin-review-list article,.admin-settings-list article){background:linear-gradient(145deg,rgba(255,255,255,.88),rgba(248,250,247,.72));border-color:rgba(30,42,34,.14);box-shadow:inset 0 1px 0 rgba(255,255,255,.95),0 14px 36px rgba(30,42,34,.07);color:#202722}
      :root[data-theme="light"] .venro-admin-content :is(p,small,label,.muted,.admin-muted){color:#59645d}
      :root[data-theme="light"] .venro-admin-content :is(input,select,textarea){background:#fff;color:#171c19;border-color:rgba(30,42,34,.2);color-scheme:light}
      :root[data-theme="light"] .venro-admin-content :is(table,th,td){border-color:rgba(30,42,34,.14)}
      :root[data-theme="light"] .venro-admin-content :is(th){color:#59645d}
      :root[data-theme="light"] .venro-admin-content :is(button,[role="button"]){border-color:rgba(30,42,34,.2)}
      @media(prefers-reduced-transparency:reduce){
        .venro-admin-top,.venro-admin-nav,.venro-admin-menu-trigger,.venro-admin-drawer{-webkit-backdrop-filter:none;backdrop-filter:none}
        .venro-admin-top,.venro-admin-nav{background:#090b09}
        .venro-admin-menu-trigger,.venro-admin-drawer{background:#171b19}
      }
      @media(prefers-reduced-motion:reduce){.venro-admin-menu-trigger,.venro-admin-burger i,.venro-admin-nav a{transition:none}}
    `}</style>
    <header className="venro-admin-top">
      <Link href="/admin" className="venro-admin-brand" aria-label="VÉNRO admin home"><Image src="/brand/venro-chrome.svg" alt="VÉNRO" width={210} height={46} priority/></Link>
      <div className="venro-admin-topmeta"><span>PRIVATE CONTROL ROOM</span><AdminLogout/></div>
      <div className="venro-admin-mobile"><AdminMobileNav/></div>
    </header>
    <aside className="venro-admin-nav" aria-label="Admin sections">
      {linkGroups.map(group=><section className="venro-admin-nav-group" key={group.label}><p>{group.label}</p>{group.items.map(([label,href])=><Link href={href} key={href}>{label}</Link>)}</section>)}
      <div className="venro-admin-nav-theme"><ThemeToggle/></div>
    </aside>
    <div className="venro-admin-content">{children}</div>
  </div>;
}