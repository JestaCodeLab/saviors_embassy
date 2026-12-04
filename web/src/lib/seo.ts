import type { Metadata } from "next";
import { church } from "./church";

export const siteUrl = (process.env.SITE_URL || "http://localhost:3000").replace(/\/+$/, "");

// The picture shown when a page without its own is shared. 1200 × 630.
export const shareImage = { url: "/images/og.jpg", width: 1200, height: 630, alt: `${church.name}, ${church.tagline}` };

// A page's title, description, address and share preview, kept in step.
// A page's openGraph replaces the layout's as a whole, so it is built in full here.
export function pageMeta({ title, description, path, image }: { title?: string; description: string; path: string; image?: string }): Metadata {
  const full = title ? `${title} — ${church.name}` : `${church.name} — Church in ${church.address}`;
  const images = [image ? { url: image, alt: title ?? church.name } : shareImage];
  return {
    title: title ?? { absolute: full },
    description,
    alternates: { canonical: path },
    openGraph: { title: full, description, url: path, siteName: church.name, locale: "en_GH", type: "website", images },
    twitter: { card: "summary_large_image", title: full, description, images },
  };
}

// Search engines cut descriptions off at about this length.
export const summary = (text: string, fallback: string) => {
  const clean = text.replace(/\s+/g, " ").trim() || fallback;
  return clean.length > 160 ? `${clean.slice(0, 157).trimEnd()}…` : clean;
};
