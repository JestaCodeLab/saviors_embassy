"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Item } from "@/lib/tracks";
import { Icon } from "./icons";
import { usePlayer, type Track } from "./player";

export const toTrack = (s: Item): Track => ({ id: s.id, title: s.title, sub: `${s.service} · ${s.preacher}`, image: s.image, embed: s.embed });

// Plays items[i] with the rest of the list queued for previous/next.
export function PlayButton({ items, index = 0, label, className, size = 18 }: { items: Item[]; index?: number; label?: string; className: string; size?: number }) {
  const { play } = usePlayer();
  return (
    <button type="button" onClick={() => play(items.map(toTrack), index)} aria-label={label ? undefined : `Play ${items[index].title}`} className={className}>
      <Icon name="play" size={size} />
      {label}
    </button>
  );
}

const Empty = ({ title, text }: { title: string; text: string }) => (
  <div className="flex flex-col items-center gap-2.5 rounded-[20px] border border-dashed border-cream/25 px-8 py-14 text-center">
    <p className="font-display text-xl font-semibold">{title}</p>
    <p className="max-w-md text-muted">{text}</p>
  </div>
);

export function Library({ items }: { items: Item[] }) {
  const { current } = usePlayer();
  const [service, setService] = useState("All");
  const [query, setQuery] = useState("");
  const services = ["All", ...["The Jesus Master Class", "Gethsemane Experience", "Voices in the Night", "SECURE"].filter((s) => items.some((i) => i.service === s)),
    ...new Set(items.map((i) => i.service).filter((s) => s && !["The Jesus Master Class", "Gethsemane Experience", "Voices in the Night", "SECURE"].includes(s)))];
  const q = query.trim().toLowerCase();
  const shown = items.filter((s) => (service === "All" || s.service === service) && `${s.title} ${s.seriesTitle} ${s.dateLabel} ${s.preacher}`.toLowerCase().includes(q));

  return (
    <div className="flex flex-col gap-5">
      <h2 className="h-section max-md:text-base">All messages</h2>
      <div className="flex flex-col-reverse gap-4 md:flex-row md:flex-wrap md:items-center md:justify-between">
        <div role="group" aria-label="Filter by service" className="flex gap-2 overflow-x-auto md:flex-wrap">
          {services.map((s) => (
            <button key={s} type="button" aria-pressed={s === service} onClick={() => setService(s)}
              className="shrink-0 rounded-full border border-cream/25 px-[18px] py-3 text-sm font-medium text-sand aria-pressed:border-cream aria-pressed:bg-cream aria-pressed:font-semibold aria-pressed:text-ink">
              {s}
            </button>
          ))}
        </div>
        <label className="flex h-12 items-center gap-2.5 rounded-full border border-white/10 bg-panel px-4 md:w-80">
          <Icon name="search" />
          <span className="sr-only">Search sermons</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search title, series or date" className="min-w-0 flex-1 bg-transparent text-[15px] outline-none" />
        </label>
      </div>
      <p className="text-sm text-muted">{shown.length} {shown.length === 1 ? "message" : "messages"}</p>
      <ul className="flex flex-col gap-1.5 md:gap-2">
        {shown.map((s, i) => (
          <li key={s.id} className="flex items-center gap-3 rounded-[18px] bg-panel p-2.5 md:gap-5 md:rounded-2xl md:px-4 md:py-3.5">
            <Image src={s.image} alt="" width={72} height={72} className="size-14 rounded-xl object-cover md:size-[72px]" />
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <span className="text-[15px] font-semibold leading-tight md:font-display md:text-[17px]">{s.title}</span>
              <span className="text-xs text-muted md:text-sm">{s.service} · <span className="max-md:hidden">{s.preacher}</span><span className="md:hidden">{s.dayLabel}</span></span>
            </div>
            {s.series && (
              <Link href={`/sermons/series/${s.series}`} className="hidden items-center gap-2 rounded-full border border-gold/50 bg-gold/10 px-3.5 py-2 text-xs font-bold tracking-wide text-gold md:flex">
                <Icon name="list" size={14} />{s.seriesTitle} · Part {s.part}/{s.parts}
              </Link>
            )}
            {current?.id === s.id && <span className="badge self-center bg-ember text-white max-md:hidden">Now playing</span>}
            <span className="hidden w-[140px] text-sm text-sand md:block">{s.dateLabel}</span>
            <PlayButton items={shown} index={i} className="round-play size-10 md:size-[52px]" size={16} />
          </li>
        ))}
      </ul>
      {!shown.length && <Empty title="No messages found" text="Try another service or a different search." />}
    </div>
  );
}

export function SeriesParts({ items }: { items: Item[] }) {
  const { current } = usePlayer();
  if (!items.length) return <Empty title="Coming soon" text="Each message will be posted here as part of this series." />;
  return (
    <ol className="flex flex-col gap-1.5 md:gap-2">
      {items.map((s, i) => (
        <li key={s.id} className={`flex items-center gap-3.5 rounded-[18px] border bg-panel p-3.5 md:gap-5 md:rounded-2xl md:px-5 md:py-4 ${current?.id === s.id ? "border-gold/50" : "border-transparent"}`}>
          <span className="w-7 font-display text-lg font-bold text-gold md:w-14 md:text-[28px]">{String(s.part).padStart(2, "0")}</span>
          <Image src={s.image} alt="" width={72} height={72} className="size-14 shrink-0 rounded-xl object-cover md:size-[72px]" />
          <div className="flex min-w-0 flex-1 flex-col-reverse gap-1 md:flex-col md:gap-1.5">
            <span className="text-xs text-muted md:font-bold md:uppercase md:tracking-[0.14em]">Part {s.part} · {s.dayLabel}</span>
            <span className="text-[15px] font-semibold md:font-display md:text-[17px]">{s.title}</span>
          </div>
          {current?.id === s.id && <span className="badge self-center bg-ember text-white max-md:hidden">Now playing</span>}
          <span className="hidden w-[140px] text-sm text-sand md:block">{s.dateLabel}</span>
          <PlayButton items={items} index={i} className="round-play size-10 md:size-[52px]" size={16} />
        </li>
      ))}
    </ol>
  );
}
