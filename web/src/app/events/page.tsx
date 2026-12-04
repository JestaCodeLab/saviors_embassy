import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { church, localPhone, services, telHref } from "@/lib/church";
import { getCountdownLabel, getEvents } from "@/lib/content";
import { calendarUrl, dayDate, nightsOf, ordinalRange } from "@/lib/format";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: "Events", path: "/events", description: `Upcoming programmes and weekly services at ${church.name}, ${church.address}.` });

export default async function Events() {
  const { upcoming, past } = await getEvents();
  const e = upcoming.find((x) => x.featured) ?? upcoming[0];
  const recent = past[0];
  const starts = e ? await getCountdownLabel(e.startsAt) : null;
  const nights = e ? nightsOf(e.startsAt, e.endsAt) : [];
  // Every event except the one featured above. The weekly services have their own section.
  const others = [...upcoming.filter((x) => x !== e), ...past].filter((x) => !services.some((s) => s.name.toLowerCase() === x.title.trim().toLowerCase()));

  return (
    <>
      <section className="wrap flex flex-col gap-4 pt-6 pb-4 md:pt-20 md:pb-12">
        <p className="eyebrow max-md:hidden">What&apos;s on</p>
        <h1 className="h-page max-md:text-[22px]"><span className="max-md:hidden">Services &amp; events</span><span className="md:hidden">Events</span></h1>
        <p className="hidden max-w-[620px] text-lg leading-relaxed text-sand md:block">Weekly services, monthly half-nights and special programmes at the {church.tagline}, {church.area}.</p>
      </section>

      {e ? (
        <section className="wrap max-md:px-4 md:pb-24">
          <article className="flex flex-col items-center overflow-hidden rounded-[26px] bg-paper text-ink md:flex-row md:flex-wrap md:gap-12 md:rounded-[28px] md:p-12">
            {e.flyer && (
              <div className="relative w-full md:max-w-[380px]">
                <Image src={e.flyer} alt={`${e.title} flyer`} width={380} height={537} sizes="(max-width: 768px) 100vw, 380px" className="h-[300px] w-full object-cover object-[center_30%] md:h-auto md:rounded-2xl md:shadow-[0_20px_50px_rgba(11,13,20,0.25)]" />
                <span className="badge absolute top-3.5 left-3.5 bg-ember text-white md:hidden">{starts!.short}</span>
              </div>
            )}
            <div className="flex w-full min-w-0 flex-col gap-3 p-5 md:flex-[1_1_440px] md:gap-5 md:p-0">
              <span className="badge bg-ember text-white max-md:hidden">{starts!.date}</span>
              <h2 className="h-feature max-md:text-[22px]">{e.title}</h2>
              {e.theme && <p className="font-serif text-lg leading-snug italic md:text-[26px]">{e.theme} <span className="font-sans text-xs font-semibold text-stone not-italic md:text-[15px]">{e.scripture}</span></p>}
              {nights.length > 1 && (
                <ul className="grid grid-cols-3 gap-2 md:gap-3">
                  {nights.map((n, i) => (
                    <li key={n} className="flex flex-col gap-0.5 rounded-[14px] bg-ink px-2 py-3 text-cream max-md:text-center md:rounded-2xl md:p-5">
                      <span className="label-caps text-gold max-md:hidden">Night {i + 1}</span>
                      <span className="hidden font-display text-xl font-bold md:block">{dayDate(n).replace(",", "")}</span>
                      <span className="label-caps text-gold md:hidden">{dayDate(n).slice(0, 3)}</span>
                      <span className="font-display text-[22px] font-bold md:hidden">{new Date(n).getUTCDate()}</span>
                      <span className="text-[11px] text-muted md:text-sm">{e.timeLabel.split(" ")[0]}</span>
                    </li>
                  ))}
                </ul>
              )}
              <p className="text-sm leading-relaxed md:text-base">
                <span className="md:flex md:items-center md:gap-2.5">
                  <Icon name="users" className="text-ember max-md:hidden" />
                  <span>{e.host && <>Host: <strong>{e.host}</strong></>}{e.guest && <> · Guest: <strong>{e.guest}</strong></>}</span>
                </span>
                <span className="mt-2 flex items-center gap-2.5 max-md:hidden"><Icon name="pin" className="text-ember" />Venue: {e.venue}</span>
              </p>
              <div className="flex gap-2.5 md:flex-wrap md:gap-3">
                <Link href={`/events/${e.slug}`} className="btn-dark max-md:flex-1 max-md:px-3 max-md:py-3.5 max-md:text-sm">Event details<Icon name="arrow" className="max-md:hidden" /></Link>
                {[...church.phones].reverse().map((p) => <a key={p} href={telHref(p)} className="btn-outline-dark max-md:hidden"><Icon name="phone" size={16} />Call {localPhone(p)}</a>)}
                <a href={calendarUrl(e)} className="btn-outline-dark flex-1 px-3 py-3.5 text-sm font-bold md:hidden">Add to calendar</a>
              </div>
            </div>
          </article>
        </section>
      ) : (
        <p className="wrap pb-16 text-muted">New programmes will be announced soon.</p>
      )}

      <section className="wrap flex flex-col gap-3 pt-9 max-md:px-4 md:gap-10 md:pt-0 md:pb-24">
        <div className="flex flex-col gap-3">
          <p className="eyebrow max-md:hidden">Every week &amp; every month</p>
          <h2 className="h-section max-md:px-1 max-md:text-base"><span className="max-md:hidden">Regular services</span><span className="md:hidden">Every week &amp; month</span></h2>
        </div>
        <div className="flex flex-col gap-3 md:grid md:grid-cols-[repeat(auto-fit,minmax(300px,1fr))] md:gap-6">
          {services.map((s) => (
            <article key={s.name} className="flex items-center gap-3.5 overflow-hidden rounded-[20px] bg-panel p-2.5 md:flex-col md:items-stretch md:gap-0 md:p-0">
              <div className="relative h-[104px] w-20 shrink-0 overflow-hidden rounded-[14px] md:aspect-4/5 md:h-auto md:w-full md:rounded-none">
                <Image src={s.flyer} alt={`${s.name} flyer`} fill sizes="(max-width: 768px) 80px, 33vw" className="object-cover object-top" />
              </div>
              <div className="flex min-w-0 flex-col gap-1 md:gap-2 md:p-6">
                <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-gold md:text-[13px]"><Icon name="clock" size={15} className="max-md:hidden" /><span className="max-md:hidden">{s.eventsWhen}</span><span className="md:hidden">{s.mobileWhen}</span></p>
                <h3 className="display text-sm leading-snug md:text-xl">{s.name}</h3>
                <p className="text-xs leading-relaxed text-muted md:text-[15px]"><span className="max-md:hidden">{s.eventsAbout}</span><span className="md:hidden">{s.short[1]}</span></p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {recent && (
        <>
          <section className="hidden bg-panel md:block">
            <div className="wrap flex flex-wrap items-center gap-14 py-24">
              <div className="flex min-w-0 flex-[1_1_480px] flex-col gap-5">
                <p className="eyebrow">Recent programme</p>
                <h2 className="h-feature">{recent.title}</h2>
                <ul className="flex flex-wrap gap-x-5 gap-y-2.5 text-lg font-semibold">
                  {([["flame", recent.theme], ["calendar", ordinalRange(recent.startsAt, recent.endsAt, false)], ["clock", recent.timeLabel]] as const).filter(([, v]) => v).map(([icon, v]) => (
                    <li key={icon} className="flex items-center gap-2"><Icon name={icon} className="text-gold" />{v}</li>
                  ))}
                </ul>
                {recent.quote && (
                  <blockquote className="flex flex-col gap-2 border-l-[3px] border-gold py-5 pl-6">
                    <p className="font-serif text-2xl leading-snug italic">“{recent.quote}”</p>
                    <cite className="text-sm font-semibold text-gold not-italic">{recent.scripture} (KJV)</cite>
                  </blockquote>
                )}
                <Link href={`/events/${recent.slug}`} className="btn-gold self-start"><Icon name="image" />Event details, photos &amp; sermons<Icon name="arrow" /></Link>
              </div>
              {recent.flyer && <Image src={recent.flyer} alt={`${recent.title} flyer`} width={380} height={569} sizes="380px" className="h-auto w-full max-w-[380px] rounded-2xl" />}
            </div>
          </section>
          <section className="flex flex-col gap-3 px-4 pt-9 md:hidden">
            <h2 className="display px-1 text-base">Recent</h2>
            <Link href={`/events/${recent.slug}`} className="relative flex h-[200px] items-end overflow-hidden rounded-[22px]">
              {recent.flyer && <Image src={recent.flyer} alt="" fill sizes="100vw" className="object-cover object-[center_35%]" />}
              <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,transparent_20%,rgba(11,13,20,0.9))]" />
              <span className="relative flex flex-col gap-1 p-[18px]">
                <span className="display text-lg">{recent.title}</span>
                <span className="text-[13px] text-sand">{recent.theme} · Photos, sermons &amp; details →</span>
              </span>
            </Link>
          </section>
        </>
      )}

      {others.length > 0 && (
        <section className="wrap flex flex-col gap-4 pt-9 max-md:px-4 md:gap-10 md:py-24">
          <h2 className="h-section max-md:px-1 max-md:text-base">More events</h2>
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-[repeat(auto-fill,minmax(260px,1fr))] md:gap-6">
            {others.map((x) => (
              <li key={x.slug}>
                <Link href={`/events/${x.slug}`} className="flex h-full flex-col overflow-hidden rounded-[20px] bg-panel">
                  <div className="relative aspect-3/4">
                    <Image src={x.flyer || "/images/worship.jpg"} alt={`${x.title} flyer`} fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover object-top" />
                    {upcoming.includes(x) && <span className="badge absolute top-3 left-3 bg-ember px-2.5 py-1 text-[10px] text-white">Upcoming</span>}
                  </div>
                  <span className="flex flex-col gap-1 p-3.5 md:p-5">
                    <span className="display text-sm md:text-lg">{x.title}</span>
                    <span className="text-xs text-muted md:text-sm">{ordinalRange(x.startsAt, x.endsAt)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
