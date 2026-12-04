import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Countdown, ShareButton } from "@/components/actions";
import { Gallery } from "@/components/gallery";
import { Icon } from "@/components/icons";
import { MapEmbed } from "@/components/map-embed";
import { PlayButton } from "@/components/sermons";
import { callPhone, church, localPhone, ph, telHref } from "@/lib/church";
import { getContent, getEvents } from "@/lib/content";
import { calendarUrl, dayDate, ordinalRange } from "@/lib/format";
import { toItems } from "@/lib/tracks";
import { JsonLd } from "@/components/json-ld";
import { pageMeta, siteUrl, summary } from "@/lib/seo";

const find = async (slug: string) => (await getContent()).events.find((e) => e.slug === slug);

export async function generateStaticParams() {
  const { events } = await getContent();
  // Cache Components needs at least one entry, even before any event exists.
  return events.length ? events.map((e) => ({ slug: e.slug })) : [{ slug: "none" }];
}

export async function generateMetadata({ params }: PageProps<"/events/[slug]">): Promise<Metadata> {
  const e = await find((await params).slug);
  if (!e) return {};
  const when = [ordinalRange(e.startsAt, e.endsAt), e.timeLabel, e.venue].filter(Boolean).join(" · ");
  return pageMeta({ title: e.title, path: `/events/${e.slug}`, description: summary(`${when}. ${e.theme || e.description}`, when), image: e.flyer || undefined });
}

export default function EventPage({ params }: PageProps<"/events/[slug]">) {
  return (
    <Suspense fallback={<p className="wrap py-20 text-muted">Loading event…</p>}>
      {params.then(({ slug }) => <Event slug={slug} />)}
    </Suspense>
  );
}

const circle = "grid size-11 place-items-center rounded-full bg-ink/70";
const dashed = "rounded-3xl border border-dashed border-cream/25";

async function Event({ slug }: { slug: string }) {
  const [content, { upcoming, past }] = await Promise.all([getContent(), getEvents()]);
  const e = content.events.find((x) => x.slug === slug);
  if (!e) notFound();
  const isPast = past.some((x) => x.slug === slug);
  const parts = toItems(content.sermons.filter((s) => s.series && s.series === e.series), content.series).sort((a, b) => a.part - b.part);
  const next = upcoming.find((x) => x.slug !== slug);
  const previous = past.find((x) => x.slug !== slug && x.gallery.length);
  const recap = e.recap && ph(e.recap.startsWith("[") ? "" : e.recap, e.recap);
  const guestTitle = e.guestTitle.startsWith("[") ? ph("", e.guestTitle) : e.guestTitle;
  const facts = ([["Dates", ordinalRange(e.startsAt, e.endsAt, false), "calendar"], ["Time", e.timeLabel, "clock"], ["Host", e.host, "user"], ["Venue", e.venue, "pin"]] as const).filter(([, v]) => v);

  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "Event",
        name: e.title,
        startDate: e.startsAt,
        endDate: e.endsAt,
        eventStatus: "https://schema.org/EventScheduled",
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        description: summary(e.description, e.theme || e.title),
        url: `${siteUrl}/events/${e.slug}`,
        ...(e.flyer && { image: [new URL(e.flyer, siteUrl).href] }),
        location: { "@type": "Place", name: e.venue || church.tagline, address: church.address },
        organizer: { "@type": "Organization", name: church.name, url: siteUrl },
      }} />
      {/* Phone artwork header */}
      <div className="relative h-[440px] overflow-hidden md:hidden">
        {e.flyer && <Image src={e.flyer} alt={`${e.title} flyer`} fill preload sizes="100vw" className="object-cover object-[center_30%]" />}
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,13,20,0.4),transparent_25%,rgba(11,13,20,0.55)_70%,#0b0d14)]" />
        <div className="absolute inset-x-3 top-3 flex justify-between">
          <Link href="/events" aria-label="Back to events" className={circle}><Icon name="left" size={20} /></Link>
          <ShareButton title={e.title} className={circle} />
        </div>
      </div>

      <section className="wrap relative flex flex-col gap-8 max-md:-mt-[60px] md:pt-12 md:pb-20">
        <nav aria-label="Breadcrumb" className="hidden gap-2 text-sm text-muted md:flex">
          <Link href="/events">Events</Link><span aria-hidden>/</span><span aria-current="page" className="text-cream">{e.title}</span>
        </nav>
        <div className="flex flex-wrap items-center gap-14">
          <div className="flex min-w-0 flex-[1_1_520px] flex-col gap-3 md:gap-5">
            <span className={`badge ${isPast ? "bg-cream/15 text-sand" : "bg-ember text-white"}`}>{isPast ? "Past event" : `Upcoming${e.tag && ` · ${e.tag}`}`}</span>
            <h1 className="display text-[24px] font-extrabold leading-[1.15] md:text-[clamp(28px,3.4vw,48px)]">{e.title}</h1>
            {e.theme && (e.quote
              ? <p className="text-[15px] font-semibold text-gold md:text-xl">{e.theme}</p>
              : <p className="font-serif text-xl text-gold italic md:text-[26px]">{e.theme} <span className="font-sans text-[15px] font-semibold text-muted not-italic">{e.scripture}</span></p>)}
            {e.quote && (
              <blockquote className="flex flex-col gap-1.5 border-gold max-md:order-1 md:border-l-[3px] md:pl-5">
                <p className="font-serif text-[17px] leading-snug italic md:text-[22px]">“{e.quote}”</p>
                <cite className="text-xs font-semibold text-gold not-italic md:text-sm md:text-muted">{e.scripture} (KJV)</cite>
              </blockquote>
            )}
            {!isPast && <Countdown to={e.startsAt} />}
            <dl className={`grid grid-cols-2 gap-2 md:grid-cols-[repeat(auto-fit,minmax(170px,1fr))] md:gap-3 ${isPast ? "" : "md:hidden"}`}>
              {facts.map(([k, v, icon]) => (
                <div key={k} className="rounded-2xl bg-panel p-3.5 md:px-[18px] md:py-4">
                  <dt className="label-caps flex items-center gap-1.5 text-muted max-md:text-[10px]"><Icon name={icon} size={14} className="text-gold max-md:hidden" />{k}</dt><dd className="mt-1 text-sm font-semibold md:text-[17px]">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-wrap gap-3 max-md:order-2">
              {isPast ? (
                <>
                  {parts.length > 0 && <PlayButton items={parts} label="Listen to the series" className="btn-gold" size={16} />}
                  {e.gallery.length > 0 && <a href="#gallery" className="btn-ghost">View photos</a>}
                </>
              ) : (
                <>
                  <a href={telHref(callPhone)} className="btn-gold"><Icon name="phone" size={16} />Call {localPhone(callPhone)}</a>
                  <a href={calendarUrl(e)} className="btn-ghost px-6"><Icon name="calendar" />Add to calendar</a>
                  <ShareButton title={e.title} label="Share" className="btn-ghost px-6 max-md:hidden" />
                </>
              )}
            </div>
          </div>
          {e.flyer && <Image src={e.flyer} alt={`${e.title} flyer`} width={400} height={600} preload sizes="400px" className="hidden h-auto w-full max-w-[400px] rounded-[20px] shadow-[0_30px_60px_rgba(0,0,0,0.5)] md:block" />}
        </div>
      </section>

      {isPast ? (
        <section className="md:bg-paper md:text-ink">
          <div className="wrap flex flex-wrap gap-12 pt-4 md:py-20">
            <h2 className="h-section hidden flex-[1_1_300px] md:block">About the programme</h2>
            <div className="flex min-w-0 flex-[2_1_520px] flex-col gap-4 text-sm leading-[1.7] md:text-[19px]">
              <p>{e.description}</p>
              {recap && <p className="text-muted md:text-stone">{recap}</p>}
            </div>
          </div>
        </section>
      ) : (
        e.programme.length > 0 && (
          <section className="bg-paper text-ink max-md:mt-8">
            <div className="wrap flex flex-col gap-8 py-12 md:py-20">
              <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
                <h2 className="h-section">Programme</h2>
                <p className="max-w-[520px] text-[17px] leading-relaxed text-stone">{e.description}</p>
              </div>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-4">
                {e.programme.map((p, i) => (
                  <article key={i} className="flex flex-col gap-2.5 rounded-[20px] bg-white p-7">
                    <span className="label-caps text-ember">{p.title}</span>
                    <span className="font-display text-2xl font-bold">{p.date}</span>
                    {p.detail && <span className="flex items-center gap-2 text-[15px] text-stone"><Icon name="clock" size={15} />{p.detail}</span>}
                  </article>
                ))}
              </div>
            </div>
          </section>
        )
      )}

      {!isPast && (e.host || e.guest) && (
        <section className="wrap flex flex-col gap-8 pt-12 md:pt-24 md:pb-12">
          <h2 className="h-section">Ministering</h2>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-6">
            {[
              { role: "Host", name: e.host, sub: "Lead Pastor, The Saviors Embassy", photo: e.host.includes("Gilord") ? content.pastor.photo : "" },
              { role: "Guest minister", name: e.guest, sub: guestTitle, photo: e.guestPhoto },
            ].filter((m) => m.name).map((m) => (
              <article key={m.role} className="flex items-center gap-5 rounded-3xl bg-panel p-5">
                {m.photo
                  ? <Image src={m.photo} alt={m.name} width={120} height={120} className="size-24 rounded-full object-cover object-[center_25%] md:size-[120px]" />
                  : <div aria-hidden className="grid size-24 shrink-0 place-items-center rounded-full border border-dashed border-cream/35 text-[11px] text-muted md:size-[120px]">{ph("", "[Photo]")}</div>}
                <div className="flex flex-col gap-1.5">
                  <span className="label-caps text-gold">{m.role}</span>
                  <span className="font-display text-xl font-bold">{m.name}</span>
                  <span className="text-sm text-muted">{m.sub}</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {parts.length > 0 && (
        <section className="wrap flex flex-col gap-3 pt-8 max-md:px-4 md:gap-7 md:pt-24 md:pb-12">
          <div className="flex flex-wrap items-end justify-between gap-4 max-md:items-baseline max-md:px-1">
            <div className="flex flex-col gap-2.5">
              <p className="eyebrow max-md:hidden">Sermon series · {parts.length} parts</p>
              <h2 className="h-section max-md:text-base"><span className="max-md:hidden">Messages from {e.title}</span><span className="md:hidden">Sermons</span></h2>
            </div>
            <Link href={`/sermons/series/${e.series}`} className="text-[13px] font-bold text-gold md:text-base"><span className="md:hidden">Play all</span><span className="inline-flex items-center gap-2 max-md:hidden">Open in sermon library<Icon name="arrow" size={16} /></span></Link>
          </div>
          <ul className="flex gap-2.5 overflow-x-auto md:grid md:grid-cols-[repeat(auto-fit,minmax(220px,1fr))] md:gap-4">
            {parts.map((s, i) => (
              <li key={s.id} className="flex shrink-0 basis-[150px] flex-col gap-2.5 rounded-[20px] bg-panel p-4 md:gap-3.5 md:p-[22px]">
                <div className="flex items-center justify-between">
                  <span className="font-display text-xl font-bold text-gold md:text-[28px]">{String(s.part).padStart(2, "0")}</span>
                  <PlayButton items={parts} index={i} className="round-play size-[34px] md:size-11" size={14} />
                </div>
                <span className="text-[11px] text-muted md:text-xs md:font-bold md:uppercase md:tracking-[0.12em]">Night {s.part} · {dayDate(s.date).replace(",", "")}</span>
                <span className="text-sm font-semibold md:font-display md:text-base">{s.title}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {e.gallery.length > 0 && (
        <section id="gallery" className="wrap flex scroll-mt-4 flex-col gap-3 pt-8 max-md:px-4 md:gap-7 md:pt-12 md:pb-24">
          <div className="flex flex-wrap items-end justify-between gap-4 max-md:items-baseline max-md:px-1">
            <div className="flex flex-col gap-2.5">
              <p className="eyebrow max-md:hidden">Gallery</p>
              <h2 className="h-section max-md:text-base"><span className="max-md:hidden">Moments from the nights</span><span className="md:hidden">Gallery</span></h2>
            </div>
            <span className="text-xs text-muted md:text-sm">{e.gallery.length} photos</span>
          </div>
          <Gallery photos={e.gallery} />
        </section>
      )}

      {!isPast && (
        <>
          <section className="wrap grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-6 py-12 md:pb-24">
            {parts.length === 0 && (
              <div className={`${dashed} flex flex-col gap-3.5 p-9`}>
                <Icon name="headphones" size={32} className="text-gold" />
                <h2 className="display text-[22px]">Sermons</h2>
                <p className="leading-relaxed text-muted">Each night&apos;s message will be posted as the {e.title} series in the sermon library.</p>
                <Link href="/sermons" className="inline-flex items-center gap-2 self-start text-[15px] font-bold text-gold">Go to sermons<Icon name="arrow" size={16} /></Link>
              </div>
            )}
            {e.gallery.length === 0 && (
              <div className={`${dashed} flex flex-col gap-3.5 p-9`}>
                <Icon name="image" size={32} className="text-gold" />
                <h2 className="display text-[22px]">Gallery</h2>
                <p className="leading-relaxed text-muted">Photos from the programme will appear here afterwards.</p>
                {previous && <Link href={`/events/${previous.slug}`} className="inline-flex items-center gap-2 self-start text-[15px] font-bold text-gold">See photos from {previous.title}<Icon name="arrow" size={16} /></Link>}
              </div>
            )}
          </section>
          <section className="bg-panel">
            <div className="wrap flex flex-wrap items-stretch gap-6 py-12 md:py-20">
              <MapEmbed className="min-h-[300px] flex-[1_1_520px] rounded-3xl" />
              <div className="flex min-w-0 flex-[1_1_300px] flex-col justify-center gap-3.5">
                <h2 className="display text-[26px]">Venue</h2>
                <p className="text-lg leading-relaxed">The {church.tagline}<br />{church.address}</p>
                <p className="text-muted">For more info: {[...church.phones].reverse().map((p, i) => (
                  <span key={p}>{i > 0 && " / "}<a href={telHref(p)} className="font-bold text-gold">{localPhone(p).replace(/ /g, "")}</a></span>
                ))}</p>
                <a href={church.directionsUrl} className="btn-gold self-start px-6 py-3.5 text-[15px]"><Icon name="directions" size={15} />Get directions</a>
              </div>
            </div>
          </section>
        </>
      )}

      {isPast && next && (
        <section className="bg-panel max-md:mt-9">
          <div className="wrap flex flex-wrap items-center justify-between gap-6 py-10 md:py-20">
            <div className="flex flex-col gap-2.5">
              <p className="eyebrow">Up next</p>
              <h2 className="display text-[28px]">{next.title}</h2>
              <p className="text-muted">{ordinalRange(next.startsAt, next.endsAt, false)} · {next.timeLabel}</p>
            </div>
            <Link href={`/events/${next.slug}`} className="btn-gold">See event details<Icon name="arrow" /></Link>
          </div>
        </section>
      )}
    </>
  );
}
