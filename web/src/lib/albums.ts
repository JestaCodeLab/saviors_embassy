import { getContent } from "./content";
import type { Album } from "./types";

// Albums made in WordPress, plus the photos of every event that has some.
export async function getAlbums(): Promise<Album[]> {
  const { albums, events } = await getContent();
  const taken = new Set(albums.map((a) => a.slug));
  const fromEvents = events
    .filter((e) => e.gallery.length && !taken.has(e.slug))
    .map((e) => ({ slug: e.slug, title: e.title, date: e.startsAt.slice(0, 10), cover: "", photos: e.gallery }));
  return [...albums.filter((a) => a.photos.length), ...fromEvents].sort((a, b) => b.date.localeCompare(a.date));
}
