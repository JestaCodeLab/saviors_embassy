import { church } from "./church";

// Ghana is on UTC all year.
const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...o });

export const shortDate = (iso: string) =>
  fmt({ weekday: "short", day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));

export function dateRange(start: string, end: string) {
  const long = fmt({ day: "numeric", month: "long", year: "numeric" });
  return long.formatRange(new Date(start), new Date(end));
}

export function calendarUrl(e: { title: string; startsAt: string; endsAt: string; venue: string }) {
  const stamp = (iso: string) => new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g, "");
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: e.title,
    dates: `${stamp(e.startsAt)}/${stamp(e.endsAt)}`,
    location: `${e.venue}, ${church.address}`,
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}

// Accepts an Audiomack page link or embed link and returns the player address.
export function audiomackEmbed(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.protocol !== "https:" || !/^(www\.)?audiomack\.com$/.test(u.hostname)) return null;
    const p = u.pathname.split("/").filter(Boolean);
    if (p[0] === "embed") return `https://audiomack.com/${p.join("/")}`;
    const [artist, kind, slug] = p;
    if (!slug || !["song", "album", "playlist"].includes(kind)) return null;
    return `https://audiomack.com/embed/${artist}/${kind}/${slug}`;
  } catch {
    return null;
  }
}

export const dayDate = (iso: string) => fmt({ weekday: "short", day: "numeric", month: "short" }).format(new Date(iso));

// "6th – 8th Dec 2026"
export function ordinalRange(start: string, end: string, year = true) {
  const a = new Date(start);
  const b = new Date(end);
  const ord = (n: number) => `${n}${n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th"}`;
  const mon = (d: Date) => fmt({ month: "short" }).format(d);
  const first = ord(a.getUTCDate()) + (a.getUTCMonth() === b.getUTCMonth() ? "" : ` ${mon(a)}`);
  const range = a.toDateString() === b.toDateString() ? "" : `${first} – `;
  return `${range}${ord(b.getUTCDate())} ${mon(b)}${year ? ` ${b.getUTCFullYear()}` : ""}`;
}

export function nightsOf(start: string, end: string) {
  const out: string[] = [];
  const day = 86400000;
  for (let t = Date.parse(start); t <= Date.parse(end) && out.length < 7; t += day) out.push(new Date(t).toISOString());
  return out;
}

// Accepts a YouTube Shorts, watch, share or embed link.
export function youtubeId(url: string): string | null {
  return url.match(/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:shorts\/|embed\/|watch\?(?:.*&)?v=)|youtu\.be\/)([\w-]{11})/)?.[1] ?? null;
}

// "https://www.instagram.com/reel/CODE/?igsh=…" (also /p/ and /reels/ links).
export function instagramEmbed(url = ""): string | null {
  const m = url.trim().match(/^https:\/\/(?:www\.)?instagram\.com\/(?:[\w.]+\/)?(reels?|p|tv)\/([\w-]+)/);
  return m ? `https://www.instagram.com/${m[1] === "reels" ? "reel" : m[1]}/${m[2]}/embed/` : null;
}
