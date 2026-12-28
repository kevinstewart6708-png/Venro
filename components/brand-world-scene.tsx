"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const BrandWorldCanvas = dynamic(() => import("@/components/brand-world-canvas"), {
  ssr: false,
  loading: () => null,
});

export default function BrandWorldScene() {
  const host = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotionPreference = () => setReducedMotion(media.matches);
    syncMotionPreference();
    media.addEventListener?.("change", syncMotionPreference);

    const element = host.current;
    const observer = new IntersectionObserver(
      ([entry]) => setActive(entry.isIntersecting),
      { rootMargin: "160px 0px", threshold: 0.01 },
    );
    if (element) observer.observe(element);

    return () => {
      observer.disconnect();
      media.removeEventListener?.("change", syncMotionPreference);
    };
  }, []);

  return (
    <div ref={host} className="brand-world-canvas" aria-hidden="true">
      <span className="brand-world-fallback">V</span>
      <BrandWorldCanvas active={active && !reducedMotion} />
    </div>
  );
}
