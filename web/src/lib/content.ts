import { cacheLife, cacheTag } from "next/cache";
import { sampleContent } from "./sample-content";
import type { ChurchEvent, Content } from "./types";

// Fallback refresh timer in seconds; publishing in WordPress refreshes at once.
const REFRESH = Number(process.env.CONTENT_REFRESH_SECONDS) || 900;

export async function getContent(): Promise<Content> {
  "use cache";
  // Publishing in WordPress refreshes immediately; this is the fallback timer.
  // The long expiry keeps the last good copy if WordPress is unreachable.
  cacheLife({ stale: 300, revalidate: REFRESH, expire: 60 * 60 * 24 * 30 });
  cacheTag("content");

  const base = process.env.WORDPRESS_URL;
  const withDefaults = (c: Content): Content => ({
    ...c,
    banners: c.banners ?? [], // older plugin versions send none
    pastor: { photo: c.pastor?.photo || "/images/pastor.jpg", word: c.pastor?.word || "", bio: c.pastor?.bio || "" },
    shorts: c.shorts ?? [],
    giving: { ...c.giving, partnerUrl: c.giving.partnerUrl || process.env.PARTNER_APP_URL || "" },
  });
  if (!base) return withDefaults(sampleContent);

  const res = await fetch(`${base}/wp-json/tse/v1/content`);
  // Throw rather than fall back, so sample data never replaces real data.
  if (!res.ok) throw new Error(`WordPress returned ${res.status}`);
  return withDefaults((await res.json()) as Content);
}

export async function getEvents(): Promise<{ upcoming: ChurchEvent[]; past: ChurchEvent[] }> {
  "use cache";
  cacheLife({ stale: 300, revalidate: REFRESH, expire: 60 * 60 * 24 * 30 });
  cacheTag("content");

  const { events } = await getContent();
  const now = Date.now();
  const sorted = [...events].sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  return {
    upcoming: sorted.filter((e) => Date.parse(e.endsAt) >= now),
    past: sorted.filter((e) => Date.parse(e.endsAt) < now).reverse(),
  };
}

// "Starts this Sunday" / "In 2 days" labels, recalculated with the cache.
export async function getCountdownLabel(startsAt: string): Promise<{ long: string; short: string; date: string }> {
  "use cache";
  cacheLife({ stale: 300, revalidate: REFRESH, expire: 60 * 60 * 24 * 30 });
  const start = new Date(startsAt);
  const days = Math.floor(start.getTime() / 86400000) - Math.floor(Date.now() / 86400000);
  const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "long", timeZone: "UTC" }).format(start);
  const full = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(start).replace(",", "");
  const date = Date.now() < start.getTime() ? `Starts ${full}` : "Happening this week";
  if (days <= 0) return { long: "Happening now", short: "Now", date };
  if (days === 1) return { long: "Starts tomorrow", short: "Tomorrow", date };
  return {
    date,
    long: days < 7 ? `Starts this ${weekday}` : `Starts ${weekday} ${start.getUTCDate()}`,
    short: `In ${days} days`,
  };
}
