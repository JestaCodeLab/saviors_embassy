import type { MetadataRoute } from "next";
import { getAlbums } from "@/lib/albums";
import { getContent } from "@/lib/content";
import { siteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ events, series }, albums] = await Promise.all([getContent(), getAlbums()]);
  return [
    "", "/about", "/events", "/sermons", "/sermons/shorts", "/gallery", "/give",
    ...events.map((e) => `/events/${e.slug}`),
    ...series.map((s) => `/sermons/series/${s.slug}`),
    ...albums.map((a) => `/gallery/${a.slug}`),
  ].map((path) => ({ url: `${siteUrl}${path}` }));
}
