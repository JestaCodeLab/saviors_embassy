// Reads the church's uploads from the Audiomack Data API, so publishing there
// is enough to show a sermon on the website. https://audiomack.com/data-api/docs
import { createHmac, randomBytes } from "node:crypto";
import type { Sermon } from "./types";

const API = "https://api.audiomack.com/v1";

type Upload = {
  id: string | number;
  title: string;
  url_slug: string;
  type?: string;
  released?: string | number;
  uploaded?: string | number;
  image?: string;
  artist?: string;
  repost?: unknown;
};

const encode = (v: string) => encodeURIComponent(v).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);

// OAuth 1.0a signature using only the app's key and secret (public data, no user login).
function authorization(url: URL, key: string, secret: string) {
  const oauth: Record<string, string> = {
    oauth_consumer_key: key,
    oauth_nonce: randomBytes(16).toString("hex"),
    oauth_signature_method: "HMAC-SHA1",
    oauth_timestamp: String(Math.floor(Date.now() / 1000)),
    oauth_version: "1.0",
  };
  const params = [...Object.entries(oauth), ...url.searchParams]
    .map(([k, v]) => [encode(k), encode(v)])
    .sort(([a, x], [b, y]) => (a === b ? (x < y ? -1 : 1) : a < b ? -1 : 1))
    .map(([k, v]) => `${k}=${v}`)
    .join("&");
  const base = ["GET", encode(url.origin + url.pathname), encode(params)].join("&");
  oauth.oauth_signature = createHmac("sha1", `${encode(secret)}&`).update(base).digest("base64");
  return "OAuth " + Object.entries(oauth).map(([k, v]) => `${k}="${encode(v)}"`).join(", ");
}

// Audiomack has no "service" field, so it is read from the title.
// "Gethsemane: Walking in power" or "Walking in power | Voices in the Night" both work.
const SERVICES: [RegExp, string][] = [
  [/jesus master ?class|master ?class|\bjmc\b/i, "The Jesus Master Class"],
  [/gethsemane( experience)?/i, "Gethsemane Experience"],
  [/voices in the night/i, "Voices in the Night"],
  [/\bsecure\b/i, "SECURE"],
];

function describe(raw: string) {
  const match = SERVICES.find(([pattern]) => pattern.test(raw));
  if (!match) return { service: "Message", title: raw.trim() };
  const parts = raw.split(/\s*[|:–—]\s*|\s+-\s+/).filter(Boolean);
  const rest = parts.filter((p) => !(match[0].test(p) && p.replace(match[0], "").trim().length < 3));
  return { service: match[1], title: rest.join(" – ") || raw.trim() };
}

export const audiomackConfigured = () =>
  !!(process.env.AUDIOMACK_ARTIST_SLUG && process.env.AUDIOMACK_CONSUMER_KEY && process.env.AUDIOMACK_CONSUMER_SECRET);

export async function audiomackSermons(): Promise<Sermon[]> {
  const artist = process.env.AUDIOMACK_ARTIST_SLUG!;
  const url = new URL(`${API}/artist/${encodeURIComponent(artist)}/uploads`);
  url.searchParams.set("limit", "100");
  const res = await fetch(url, {
    headers: { Authorization: authorization(url, process.env.AUDIOMACK_CONSUMER_KEY!, process.env.AUDIOMACK_CONSUMER_SECRET!) },
  });
  // A wrong key or name is a setup mistake: report it without taking the site down.
  if ([400, 401, 403, 404].includes(res.status)) {
    console.error(`Audiomack rejected the request (${res.status}). Check the AUDIOMACK_ settings.`);
    return [];
  }
  // Anything else is temporary: throwing keeps the last good copy of the page.
  if (!res.ok) throw new Error(`Audiomack returned ${res.status}`);

  const body = await res.json();
  const uploads: Upload[] = Array.isArray(body.results) ? body.results : [];
  const preacher = process.env.AUDIOMACK_DEFAULT_PREACHER || "Pastor BB Gilord";

  return uploads
    .filter((u) => u.url_slug && !u.repost && ["song", "album", "playlist", undefined].includes(u.type))
    .map((u) => ({
      id: `am-${u.id}`,
      ...describe(u.title),
      date: new Date(Number(u.released || u.uploaded || 0) * 1000).toISOString().slice(0, 10),
      preacher,
      audiomackUrl: `https://audiomack.com/${artist}/${u.type ?? "song"}/${u.url_slug}`,
      series: "",
      part: 0,
      image: u.image ?? "",
    }));
}
