"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Home, Search, Bookmark, ShoppingBag, UserRound } from "lucide-react";

export default function MobileAppBar() {
  const pathname = usePathname();
  const [count, setCount] = useState(0);
  const [isInstalledPwa, setIsInstalledPwa] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setIsInstalledPwa(standalone);
  }, []);

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const response = await fetch("/api/cart", { cache: "no-store" });
        const data = await response.json();
        if (active && response.ok) {
          setCount(Array.isArray(data.items) ? data.items.reduce((sum: number, item: { quantity?: number }) => sum + Number(item.quantity ?? 0), 0) : 0);
        }
      } catch { /* Keep the app bar usable when the cart endpoint is unavailable. */ }
    };
    void refresh();
    window.addEventListener("venro:cart-updated", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      active = false;
      window.removeEventListener("venro:cart-updated", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  if (!isInstalledPwa || pathname.startsWith("/admin") || pathname.startsWith("/checkout")) return null;
  const items = [
    { href: "/", label: "Home", Icon: Home, active: pathname === "/" },
    { href: "/shop", label: "Discover", Icon: Search, active: pathname.startsWith("/shop") || pathname.startsWith("/products") },
    { href: "/saved", label: "Saved", Icon: Bookmark, active: pathname.startsWith("/saved") },
    { href: "/cart", label: "Bag", Icon: ShoppingBag, active: pathname.startsWith("/cart"), count },
    { href: "/account", label: "Account", Icon: UserRound, active: pathname.startsWith("/account") },
  ];

  return (
    <nav className="venro-app-bar" aria-label="App navigation">
      {items.map(({ href, label, Icon, active, count: badgeCount }) => (
        <Link key={href} href={href} className={active ? "is-active" : ""} aria-current={active ? "page" : undefined}>
          <span className="venro-app-bar-icon">
            <Icon size={20} strokeWidth={active ? 2.1 : 1.65} />
            {label === "Bag" && (badgeCount ?? 0) > 0 ? <i>{(badgeCount ?? 0) > 99 ? "99+" : badgeCount}</i> : null}
          </span>
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}
