"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { church, localPhone, telHref } from "@/lib/church";
import type { Giving } from "@/lib/types";
import { GiveCard } from "./give-card";
import { MapEmbed } from "./map-embed";


const watchHash = (fn: () => void) => {
  addEventListener("hashchange", fn);
  return () => removeEventListener("hashchange", fn);
};

export function MobileGive({ giving: g }: { giving: Giving }) {
  const hash = useSyncExternalStore(watchHash, () => location.hash, () => "");
  const [picked, setTab] = useState<"give" | "partner" | null>(null);
  const tab = picked ?? (hash === "#partner" ? "partner" : "give");
  const visit = useRef<HTMLElement>(null);

  useEffect(() => {
    if (location.hash === "#visit" && matchMedia("(width < 48rem)").matches) visit.current?.scrollIntoView();
  }, []);

  return (
    <div className="md:hidden">
      <section className="flex flex-col gap-4 px-4 pt-6">
        <h1 className="display px-1 text-[28px]">Give</h1>
        <div role="tablist" aria-label="Give or partner" className="grid grid-cols-2 rounded-full bg-panel p-[5px]">
          {(["give", "partner"] as const).map((t) => (
            <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
              className="h-11 rounded-full text-sm font-semibold text-sand aria-selected:bg-gold aria-selected:font-bold aria-selected:text-ink">
              {t === "give" ? "Give once" : "Partner"}
            </button>
          ))}
        </div>
      </section>

      {tab === "give" ? (
        <section className="flex flex-col gap-4 px-4 pt-5">
          <div className="rounded-3xl border border-gold/25 bg-panel p-5"><GiveCard giving={g} /></div>
          <p className="px-2 text-center font-serif text-[15px] leading-normal text-sand italic">
            “God loveth a cheerful giver.” <span className="font-sans text-xs text-gold not-italic">2 Cor 9:7</span>
          </p>
        </section>
      ) : (
        <section className="flex flex-col gap-4 px-4 pt-5">
          <div className="flex flex-col gap-2.5 rounded-3xl bg-gold p-[22px] text-ink">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em]">Partnership programme</p>
            <h2 className="display text-xl leading-tight">Partner with the ministry</h2>
            <p className="text-sm leading-relaxed">Stand with {church.name} through regular giving that carries the gospel, our services and programmes like YAT Summit.</p>
          </div>
          {/* Registration happens in the church's partner app. */}
          <div className="flex flex-col gap-3.5 rounded-3xl bg-panel p-5">
            <p className="text-sm leading-relaxed text-sand">Register in our partnership app and choose monthly, quarterly or yearly giving.</p>
            {g.partnerUrl
              ? <a href={g.partnerUrl} className="btn-gold h-[54px]">Register as a partner</a>
              : <p className="font-semibold text-gold">Partner registration opens soon.</p>}
          </div>
        </section>
      )}

      <section ref={visit} className="flex scroll-mt-16 flex-col gap-3 px-4 pt-8">
        <h2 className="display px-1 text-base">Visit us</h2>
        <div className="overflow-hidden rounded-3xl bg-panel">
          <MapEmbed className="h-56" />
          <div className="flex flex-col gap-3 p-[18px]">
            <p className="text-[15px] font-semibold leading-snug">The {church.tagline}<br /><span className="font-normal text-muted">{church.address}</span></p>
            <a href={church.directionsUrl} className="btn-gold h-[46px] text-sm">Get directions</a>
            <div className="flex gap-2">
              {church.phones.map((p) => <a key={p} href={telHref(p)} className="btn h-[46px] flex-1 border border-cream/25 px-2 text-[13px] font-semibold">{localPhone(p)}</a>)}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
