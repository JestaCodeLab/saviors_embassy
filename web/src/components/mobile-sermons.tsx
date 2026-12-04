"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Item } from "@/lib/tracks";
import { Icon } from "./icons";
import { usePlayer } from "./player";
import { PlayButton, toTrack } from "./sermons";

type SeriesCard = { slug: string; title: string; image: string; count: number };

const FILTERS: Record<string, (s: Item) => boolean> = {
  All: () => true,
  Series: (s) => !!s.series,
  Sunday: (s) => s.service.includes("Master"),
  Tuesday: (s) => s.service.includes("Gethsemane"),
  "Half-night": (s) => s.service.includes("Voices"),
};

const shortName = (service: string) =>
  service.includes("Gethsemane") ? "Gethsemane"
  : service.includes("Master") ? "Master Class"
  : service === "SECURE" ? "Secure"
  : service;
const meta = (s: Item) => `${shortName(s.service)} · ${s.dayLabel}`;

export function MobileSermons({ items, series }: { items: Item[]; series: SeriesCard[] }) {
  const { play, current } = usePlayer();
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const rows = items.filter((s) => FILTERS[filter](s) && `${s.title} ${meta(s)} ${s.seriesTitle}`.toLowerCase().includes(q));
  const latest = items[0];

  return (
    <div className="md:hidden">
      <section className="flex flex-col gap-4 px-5 pt-6">
        <h1 className="display text-[28px]">Sermons</h1>
        <label className="flex h-12 items-center gap-2.5 rounded-full border border-white/10 bg-panel px-4">
          <Icon name="search" />
          <span className="sr-only">Search sermons</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search messages" className="min-w-0 flex-1 bg-transparent text-[15px] outline-none" />
        </label>
      </section>
      <div role="group" aria-label="Filter by service" className="flex gap-2 overflow-x-auto px-5 pt-3.5 [scrollbar-width:none]">
        {Object.keys(FILTERS).map((f) => (
          <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}
            className="h-10 shrink-0 rounded-full border border-cream/20 px-4 text-[13px] font-medium text-sand aria-pressed:border-cream aria-pressed:bg-cream aria-pressed:font-semibold aria-pressed:text-ink">{f}</button>
        ))}
      </div>

      {latest && (
        <section className="px-4 pt-5">
          <div className="relative flex h-[300px] items-end overflow-hidden rounded-[26px]">
            <Image src={latest.image} alt={latest.preacher} fill sizes="100vw" className="object-cover object-[center_20%]" />
            <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,transparent_30%,rgba(11,13,20,0.92))]" />
            <div className="relative flex w-full items-end gap-3 p-[18px]">
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <span className="badge bg-ember px-2.5 py-1 text-[10px] text-white">Latest</span>
                <span className="font-display text-lg font-bold leading-tight">{latest.title}</span>
                <span className="text-[13px] text-sand">{meta(latest)}</span>
              </div>
              <PlayButton items={items} className="round-play size-14" size={20} />
            </div>
          </div>
        </section>
      )}

      {series.length > 0 && (
        <section className="flex flex-col gap-3.5 pt-8">
          <h2 className="display px-5 text-base">Series</h2>
          <div className="rail">
            {series.map((s) => (
              <Link key={s.slug} href={`/sermons/series/${s.slug}`} className="flex shrink-0 basis-[140px] flex-col gap-1.5">
                <Image src={s.image} alt="" width={140} height={176} className="h-44 w-[140px] rounded-2xl object-cover" />
                <span className="line-clamp-1 text-[13px] font-bold">{s.title}</span>
                <span className="text-xs text-muted">{s.count ? `${s.count} parts` : "Coming soon"}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="flex flex-col gap-3 px-4 pt-8">
        <div className="flex items-baseline justify-between px-1">
          <h2 className="display text-base">All messages</h2>
          <span className="text-xs text-muted">{rows.length} {rows.length === 1 ? "message" : "messages"}</span>
        </div>
        <ul className="flex flex-col gap-1.5">
          {rows.map((s, i) => (
            <li key={s.id}>
              <button type="button" aria-label={`Play ${s.title}, ${meta(s)}`} onClick={() => play(rows.map(toTrack), i)}
                className="flex w-full items-center gap-3 rounded-[18px] bg-panel p-2.5 text-left">
                <Image src={s.image} alt="" width={56} height={56} className="size-14 rounded-xl object-cover object-[center_25%]" />
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="text-[15px] font-semibold">{s.title}</span>
                  <span className="text-xs text-muted">{meta(s)}</span>
                  {s.series && <span className="self-start rounded-full bg-gold/15 px-2 py-[3px] text-[10px] font-bold uppercase tracking-[0.06em] text-gold">{s.seriesTitle} · Part {s.part}/{s.parts}</span>}
                </span>
                <span aria-hidden className={`grid size-10 shrink-0 place-items-center rounded-full ${current?.id === s.id ? "bg-ember text-white" : "bg-gold text-ink"}`}><Icon name="play" size={14} /></span>
              </button>
            </li>
          ))}
        </ul>
        {!rows.length && <p className="px-1 py-8 text-center text-muted">No messages found. Try another service or search.</p>}
        {!items.length && <p className="px-1 text-muted">Sermons will appear here soon.</p>}
      </section>
    </div>
  );
}
