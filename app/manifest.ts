import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "VÉNRO — Beyond the Ordinary",
    short_name: "VÉNRO",
    description: "A new uniform for movement. Discover VÉNRO streetwear, football culture and performance essentials.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#08090a",
    theme_color: "#08090a",
    categories: ["shopping", "lifestyle", "sports"],
    lang: "en-NG",
    dir: "ltr",
    icons: [
      { src: "/icons/venro-mark.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icons/venro-maskable.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" }
    ]
  };
}
