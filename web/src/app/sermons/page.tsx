import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ShareButton } from "@/components/actions";
import { Icon } from "@/components/icons";
import { MobileSermons } from "@/components/mobile-sermons";
import { SermonTabs } from "@/components/sermon-tabs";
import { Library, PlayButton } from "@/components/sermons";
import { getContent } from "@/lib/content";
import { toItems } from "@/lib/tracks";
import { pageMeta } from "@/lib/seo";
import { church } from "@/lib/church";

export const metadata: Metadata = pageMeta({ title: "Sermons", path: "/sermons", description: `Listen to sermons and series from ${church.name}, ${church.address}.` });

export default async function Sermons() {
  const { sermons, series } = await getContent();
  const items = toItems(sermons, series);
  const latest = items[0];

  return (
    <>
      <SermonTabs active="/sermons" className="px-4 pt-5 md:hidden" />

      <MobileSermons
        items={items}
        series={series.map((s) => ({ slug: s.slug, title: s.title, image: s.image || "/images/worship.jpg", count: sermons.filter((m) => m.series === s.slug).length }))}
      />

      <div className="max-md:hidden">
      <section className="wrap flex flex-wrap items-end justify-between gap-6 pt-6 md:pt-20 md:pb-10">
        <div className="flex flex-col gap-4">
        <p className="eyebrow max-md:hidden">Sermon library</p>
        <h1 className="h-page max-md:text-[22px]"><span className="max-md:hidden">Listen to the Word</span><span className="md:hidden">Sermons</span></h1>
        <p className="hidden max-w-[620px] text-lg leading-relaxed text-sand md:block">Catch up on single messages and full sermon series from The Jesus Master Class, Gethsemane Experience, Voices in the Night and our special programmes.</p>
        </div>
        <SermonTabs active="/sermons" className="max-md:hidden" />
      </section>

      {latest && (
        <section className="wrap pt-5 max-md:px-4 md:pt-0 md:pb-[72px]">
          <div className="relative flex h-[300px] items-end overflow-hidden rounded-[26px] md:h-auto md:flex-wrap md:items-stretch md:rounded-3xl md:border md:border-gold/30 md:bg-panel">
            <div className="absolute inset-0 md:relative md:inset-auto md:h-[340px] md:flex-[1_1_360px]">
              <Image src={latest.image} alt={latest.preacher} fill sizes="45vw" className="object-cover object-[center_25%]" />
              <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,transparent_30%,rgba(11,13,20,0.92))] md:hidden" />
            </div>
            <div className="relative flex w-full items-end gap-3 p-[18px] md:flex-[1_1_480px] md:flex-col md:items-start md:justify-center md:gap-3.5 md:p-10">
              <div className="flex min-w-0 flex-1 flex-col gap-1.5 md:flex-none md:gap-3.5">
                <span className="badge bg-ember text-white max-md:text-[10px]">Latest<span className="max-md:hidden"> message</span></span>
                <h2 className="font-display text-lg font-bold leading-tight md:text-[30px]">{latest.title}</h2>
                <p className="text-[13px] text-sand md:text-base md:font-semibold md:text-gold">{latest.service} · {latest.dateLabel}</p>
                <p className="hidden text-muted md:block">{latest.preacher}</p>
              </div>
              <div className="hidden flex-wrap gap-3 pt-2 md:flex">
                <PlayButton items={items} label="Play message" className="btn-gold" />
                {latest.audiomackUrl && <a href={latest.audiomackUrl} className="btn-ghost px-6"><Icon name="external" />Open on Audiomack</a>}
                <ShareButton title={latest.title} label="Share" className="btn-ghost px-6" />
              </div>
              <PlayButton items={items} className="round-play size-14 md:hidden" size={20} />
            </div>
          </div>
        </section>
      )}

      {series.length > 0 && (
        <section className="wrap flex flex-col gap-3.5 pt-8 max-md:px-0 md:gap-7 md:pt-0 md:pb-20">
          <div className="flex flex-col gap-2.5 max-md:px-5">
            <p className="eyebrow max-md:hidden">Go deeper</p>
            <h2 className="h-section max-md:text-base"><span className="max-md:hidden">Sermon series</span><span className="md:hidden">Series</span></h2>
          </div>
          <div className="rail md:grid md:grid-cols-[repeat(auto-fill,minmax(320px,1fr))] md:gap-6 md:overflow-visible md:p-0">
            {series.map((s) => {
              const count = sermons.filter((m) => m.series === s.slug).length;
              return (
                <Link key={s.slug} href={`/sermons/series/${s.slug}`} className="flex shrink-0 basis-[140px] flex-col overflow-hidden md:rounded-[20px] md:border md:border-white/10 md:bg-panel">
                  <div className="relative h-44 overflow-hidden rounded-2xl md:h-[220px] md:rounded-none">
                    <Image src={s.image || "/images/worship.jpg"} alt="" fill sizes="(max-width: 768px) 140px, 33vw" className="object-cover object-[center_30%]" />
                    {s.badge && <span className="badge absolute top-4 left-4 bg-ink text-gold max-md:hidden">{s.badge}</span>}
                  </div>
                  <span className="flex flex-col gap-1 pt-1.5 md:gap-2 md:px-6 md:pt-[22px] md:pb-6">
                    <span className="text-[13px] font-bold md:font-display md:text-xl md:leading-tight">{s.title}</span>
                    <span className="text-xs text-muted md:text-sm">{count ? `${count} messages` : "Coming soon"}</span>
                    <span className="hidden pt-1 text-sm font-bold text-gold md:block">{count ? "Listen to the series →" : "See what’s coming →"}</span>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <section className="wrap pt-8 max-md:px-4 md:pt-0 md:pb-24">
        {items.length ? <Library items={items} /> : <p className="text-muted">Sermons will appear here soon.</p>}
      </section>
      </div>
    </>
  );
}
