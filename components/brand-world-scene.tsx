"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ErrorInfo, type ReactNode } from "react";

const BrandWorldCanvas = dynamic(() => import("@/components/brand-world-canvas"), {
  ssr: false,
  loading: () => null,
});

class SceneErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("VÉNRO 3D scene unavailable; using static brand mark", error, info);
  }
  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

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
      <SceneErrorBoundary><BrandWorldCanvas active={active && !reducedMotion} /></SceneErrorBoundary>
    </div>
  );
}
