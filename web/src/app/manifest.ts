import type { MetadataRoute } from "next";
import { church } from "@/lib/church";

// What a phone or computer needs to add the website as an app.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: church.name,
    short_name: "TSE",
    description: `${church.name} — ${church.tagline}`,
    id: "/",
    start_url: "/",
    display: "standalone",
    background_color: "#0b0d14",
    theme_color: "#0b0d14",
    icons: [
      { src: "/images/app-192.png", sizes: "192x192", type: "image/png" },
      { src: "/images/app-512.png", sizes: "512x512", type: "image/png" },
      { src: "/images/app-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
