import type { Metadata } from "next";
import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { Countdown } from "@/components/actions";
import { EventScroller } from "@/components/event-scroller";
import { GalleryRow } from "@/components/gallery-row";
import { HeroSlider } from "@/components/hero-slider";
import { Icon } from "@/components/icons";
import { PlayButton } from "@/components/sermons";
import { Shorts } from "@/components/shorts";
import { callPhone, church, localPhone, ph, services, telHref } from "@/lib/church";
import { getContent, getCountdownLabel, getEvents } from "@/lib/content";
import { calendarUrl, dayDate, nightsOf, ordinalRange } from "@/lib/format";
import { toItems } from "@/lib/tracks";
import type { Banner, ChurchEvent } from "@/lib/types";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  path: "/",
  description: `${church.name} (${church.tagline}) is a house of prayer, praise and the Word in ${church.address}. Services Sundays and Tuesdays, plus monthly half-nights.`,
});

const mobileHeading = "display text-lg";

// One picture for wide screens and, if uploaded, another for phones. Only the one shown is downloaded.
function BannerPicture({ web, mobile, first }: { web: string; mobile?: string; first: boolean }) {
  const src = web || mobile;
  if (!src) return null;
  const common = { alt: "", fill: true, sizes: "100vw", loading: first ? "eager" : "lazy", fetchPriority: first ? "high" : "auto" } as const;
  const { props } = getImageProps({ ...common, src });
  const phone = mobile ? getImageProps({ ...common, src: mobile }).props : null;
  return (
    <picture>
      {phone && <source media="(max-width: 767px)" srcSet={phone.srcSet ?? phone.src} sizes={phone.sizes} />}
      <img {...props} alt="" className="object-cover" />
    </picture>
  );
}

// A slide uploaded from WordPress.
function BannerSlide({ banner: b, first }: { banner: Banner; first: boolean }) {
  const Title = first ? "h1" : "h2";
  const buttons = [[b.buttonLabel, b.buttonLink, "btn-gold"], [b.secondLabel, b.secondLink, "btn-ghost"]].filter(([label, link]) => label && link);
  return (
    <div className="contents">
      <BannerPicture web={b.image} mobile={b.mobileImage} first={first} />
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,13,20,0.08)_0%,rgba(11,13,20,0.52)_55%,#0b0d14_100%)]" />
      <div className="wrap relative self-end pt-10 pb-12 md:px-20 md:pt-[120px] md:pb-24">
        <div className="flex flex-col gap-3.5 md:gap-6 lg:w-[45%]">
        {b.eyebrow && <p className="eyebrow max-md:text-[11px]">{b.eyebrow}</p>}
        <Title className="display max-w-4xl text-[28px] leading-[1.15] md:text-[clamp(34px,4.2vw,60px)] md:leading-[1.1]">{b.title}</Title>
        {b.text && <p className="max-w-[560px] text-[15px] leading-relaxed text-sand md:text-[19px]">{b.text}</p>}
        {buttons.length > 0 && (
          <div className="flex flex-wrap gap-2.5 md:gap-3 md:pt-2">
            {buttons.map(([label, link, style]) => <Link key={style} href={link} className={`${style} max-md:flex-1 max-md:px-3 max-md:py-3.5 max-md:text-[15px]`}>{label}</Link>)}
          </div>
        )}
        </div>
      </div>
    </div>
  );
}

export default async function Home() {
  const [{ sermons, series, banners, shorts, pastor }, { upcoming, past }] = await Promise.all([getContent(), getEvents()]);
  const e = upcoming.find((x) => x.featured) ?? upcoming[0];
  const starts = e ? await getCountdownLabel(e.startsAt) : null;
  const ordered = [...(e ? [e] : []), ...upcoming.filter((x) => x !== e), ...past];
  // Past events have no label.
  const slides = await Promise.all(ordered.map(async (event) => ({ event, label: upcoming.includes(event) ? await getCountdownLabel(event.startsAt) : null })));
  const latest = toItems(sermons, series).slice(0, 3);
  const speakers = e && [e.host, e.guest].filter(Boolean).join(" · ");
  const word = ph(pastor.word, "[A short personal word from the pastor, or a note on his calling and ministry.]");

  return (
    <>
      <HeroSlider>
        {banners.length > 0
          ? banners.map((banner, i) => <BannerSlide key={i} banner={banner} first={i === 0} />)
          : [
              <div key="welcome" className="contents">
        <Image src="/images/worship.jpg" alt="Members of The Saviors Embassy worshipping" fill preload sizes="100vw" className="hero-photo object-cover object-[38%_center] md:object-[center_30%]" />
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,13,20,0.08)_0%,rgba(11,13,20,0.52)_55%,#0b0d14_100%)]" />
        <div className="wrap relative flex flex-wrap items-end justify-between gap-10 pb-12 md:px-20 md:pt-[120px] md:pb-24">
          <div className="hero-rise flex min-w-0 flex-[1_1_560px] flex-col gap-3.5 md:gap-6 lg:flex-[0_0_45%]">
            <p className="eyebrow max-md:text-[11px]"><span className="max-md:hidden">{church.tagline} · </span>{church.address}</p>
            <h1 className="display text-[28px] leading-[1.15] md:text-[clamp(34px,4.2vw,60px)] md:leading-[1.1]">A house of prayer,<br className="max-md:hidden" /> praise &amp; the Word</h1>
            <p className="max-w-[560px] text-[15px] leading-relaxed text-sand md:text-[19px]">
              <span className="max-md:hidden">Worship with {church.name} every Sunday morning, Tuesday evening and last Friday of the month. </span>
              Come as you are — there is room for you here.
            </p>
            <div className="flex gap-2.5 md:flex-wrap md:gap-3 md:whitespace-nowrap md:pt-2">
              <Link href="/give#visit" className="btn-gold max-md:flex-1 max-md:px-3 max-md:py-3.5 max-md:text-[15px]"><span className="md:hidden">Plan a visit</span><span className="max-md:hidden">Plan your visit</span><Icon name="arrow" className="max-md:hidden" /></Link>
              <Link href="/sermons" className="btn-ghost max-md:flex-1 max-md:px-3 max-md:py-3.5 max-md:text-[15px]"><Icon name="play" size={14} className="md:hidden" /><Icon name="headphones" className="max-md:hidden" /><span className="md:hidden">Sermons</span><span className="max-md:hidden">Listen to sermons</span></Link>
            </div>
          </div>
          {e && (
            <Link href={`/events/${e.slug}`} className="hero-card hidden min-w-0 flex-[0_1_360px] flex-col gap-3 rounded-[20px] border border-gold/45 bg-panel/90 p-6 md:flex">
              <span className="badge bg-ember text-white">{starts!.long}</span>
              <span className="display text-2xl leading-[1.1]">{e.title}</span>
              <span className="font-serif text-xl text-gold italic">{e.theme}{e.scripture && ` — ${e.scripture}`}</span>
              <span className="flex flex-col gap-2 text-[15px] text-sand">
                {([["calendar", ordinalRange(e.startsAt, e.endsAt, false)], ["clock", e.timeLabel], ["users", speakers]] as const).filter(([, v]) => v).map(([icon, v]) => (
                  <span key={icon} className="flex items-center gap-2.5"><Icon name={icon} size={16} className="text-gold" />{v}</span>
                ))}
              </span>
              <span className="inline-flex items-center gap-2 text-[15px] font-bold text-gold">See details<Icon name="arrow" size={16} /></span>
            </Link>
          )}
        </div>
        </div>,
              e && (
              <div key="event" className="contents">
                {/* A plain backdrop: the flyer carries its own picture and text. */}
                <div aria-hidden className="absolute inset-0 bg-[radial-gradient(90%_80%_at_75%_40%,rgba(242,183,5,0.16),transparent_60%),radial-gradient(70%_70%_at_0%_100%,rgba(200,54,26,0.18),transparent_70%),linear-gradient(180deg,#131726,#0b0d14)]" />
                <div className="wrap relative flex flex-col items-center gap-5 self-center pt-6 pb-10 md:flex-row md:justify-between md:gap-12 md:px-20 md:py-16">
                  {e.flyer && (
                    <Link href={`/events/${e.slug}`} className="flex shrink-0 justify-center md:order-2 md:w-[40%]">
                      <Image src={e.flyer} alt={`${e.title} flyer`} width={900} height={1274} sizes="(max-width: 768px) 70vw, 40vw"
                        className="h-auto max-h-[390px] w-auto max-w-[calc(100vw-112px)] rounded-2xl shadow-[0_30px_70px_rgba(0,0,0,0.55)] ring-1 ring-gold/30 md:max-h-[560px] md:max-w-full" />
                    </Link>
                  )}
                  <div className="flex min-w-0 flex-col items-center gap-3 text-center md:order-1 md:w-1/2 md:items-start md:gap-5 md:text-left">
                    <span className="badge self-center bg-ember text-white md:self-start">{starts!.date}</span>
                    <h2 className="max-md:sr-only display text-[26px] leading-[1.15] md:text-[clamp(32px,3.6vw,56px)] md:leading-[1.08]">{e.title}</h2>
                    {e.theme && <p className="max-md:hidden font-serif text-lg text-gold italic md:text-[26px]">{e.theme}{e.scripture && ` — ${e.scripture}`}</p>}
                    <ul className="max-md:hidden flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-sand md:justify-start md:text-base">
                      {([["calendar", ordinalRange(e.startsAt, e.endsAt)], ["clock", e.timeLabel], ["pin", e.venue]] as const).filter(([, v]) => v).map(([icon, v]) => (
                        <li key={icon} className="flex items-center gap-2"><Icon name={icon} size={17} className="text-gold" />{v}</li>
                      ))}
                    </ul>
                    <div className="w-full max-w-[420px] max-md:hidden"><Countdown to={e.startsAt} seconds /></div>
                    <div className="flex justify-center gap-2.5 md:w-auto md:justify-start md:flex-wrap md:gap-3 md:whitespace-nowrap">
                      <Link href={`/events/${e.slug}`} className="btn-gold max-md:px-8 max-md:py-3.5 max-md:text-[15px]">Event details<Icon name="arrow" /></Link>
                      <a href={calendarUrl(e)} className="btn-ghost max-md:hidden"><Icon name="calendar" />Add to calendar</a>
                    </div>
                  </div>
                </div>
              </div>
        ),
              <div key="sermons" className="contents">
          <Image src="/images/ministering.jpg" alt="Pastor BB Gilord ministering" fill sizes="100vw" className="object-cover object-[center_20%]" />
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,13,20,0.28)_0%,rgba(11,13,20,0.58)_55%,#0b0d14_100%)]" />
          <div className="wrap relative flex flex-wrap items-center justify-between gap-10 self-end pt-10 pb-12 md:px-20 md:pt-[120px] md:pb-24">
            <div className="flex min-w-0 flex-[1_1_520px] flex-col gap-3.5 md:gap-6 lg:flex-[0_0_45%]">
              <p className="eyebrow max-md:text-[11px]">Sermon library</p>
              <h2 className="display text-[28px] leading-[1.15] md:text-[clamp(34px,4.2vw,60px)] md:leading-[1.1]">Listen to the Word</h2>
              <p className="max-w-[560px] text-[15px] leading-relaxed text-sand md:text-[19px]">Catch up on messages from The Jesus Master Class, Gethsemane Experience, Voices in the Night and our special programmes.</p>
              <div className="flex gap-2.5 md:flex-wrap md:gap-3 md:whitespace-nowrap md:pt-2">
                <Link href="/sermons" className="btn-gold max-md:flex-1 max-md:px-3 max-md:py-3.5 max-md:text-[15px]"><Icon name="headphones" className="max-md:hidden" />Listen now</Link>
                <Link href="/events" className="btn-ghost max-md:flex-1 max-md:px-3 max-md:py-3.5 max-md:text-[15px]">Our services</Link>
              </div>
            </div>
          </div>
        </div>,
            ]}
      </HeroSlider>

      {slides.length > 0 && (
        <section className="rail snap-x px-4 pt-2 md:hidden">
          {slides.map(({ event: x, label }) => (
            <Link key={x.slug} href={`/events/${x.slug}`} className={`flex shrink-0 snap-start scroll-ml-4 items-center gap-3.5 rounded-[22px] border border-gold/35 bg-panel p-3 ${slides.length > 1 ? "w-[88%]" : "w-full"}`}>
              {x.flyer && <Image src={x.flyer} alt="" width={76} height={96} className="h-24 w-[76px] shrink-0 rounded-[14px] object-cover" />}
              <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                <span className={`badge px-2.5 py-1 text-[10px] ${label ? "bg-ember text-white" : "bg-cream/15 text-sand"}`}>{label?.short ?? "Past event"}</span>
                <span className="display text-base">{x.title}</span>
                <span className="text-[13px] text-muted">{[x.theme, x.timeLabel].filter(Boolean).join(" · ")}</span>
              </span>
              <Icon name="right" size={20} className="text-gold" />
            </Link>
          ))}
        </section>
      )}

      {/* On phones the Shorts move up to sit right under the events. */}
      <div className="max-md:flex max-md:flex-col max-md:*:w-full max-md:*:min-w-0">
      {/* Weekly rhythm */}
      <section className="wrap flex flex-col gap-3.5 pt-9 max-md:px-0 md:gap-10 md:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4 max-md:items-baseline max-md:px-5">
          <div className="flex flex-col gap-3">
            <p className="eyebrow max-md:hidden">Join us in worship</p>
            <h2 className="h-section max-md:text-lg"><span className="max-md:hidden">Our weekly rhythm</span><span className="md:hidden">Join us</span></h2>
          </div>
          <p className="hidden max-w-[420px] leading-relaxed text-muted md:block">All services hold at the {church.tagline}, {church.area}, with Pastor BB Gilord.</p>
          <Link href="/events" className="text-[13px] font-bold text-gold md:hidden">All events</Link>
        </div>
        <div className="rail snap-x md:grid md:grid-cols-[repeat(auto-fit,minmax(300px,1fr))] md:gap-6 md:overflow-visible md:p-0">
          {services.map((s) => (
            <article key={s.name} className="flex shrink-0 basis-[250px] snap-start flex-col overflow-hidden rounded-[22px] bg-panel md:rounded-[20px]">
              <div className="relative h-[150px] md:h-60"><Image src={s.photo} alt={s.name} fill sizes="(max-width: 768px) 250px, 33vw" className={`object-cover ${s.photoPos}`} /></div>
              <div className="flex flex-1 flex-col gap-1.5 p-4 md:gap-3 md:p-7">
                <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-gold md:text-[13px]"><Icon name="clock" size={15} className="max-md:hidden" /><span className="max-md:hidden">{s.when}</span><span className="md:hidden">{s.short[0]}</span></p>
                <h3 className="display text-[15px] leading-tight md:text-[22px] md:leading-[1.05]">{s.name}</h3>
                <p className="text-[13px] leading-relaxed text-muted md:text-base"><span className="max-md:hidden">{s.about}</span><span className="md:hidden">{s.short[1]}</span></p>
                <ul className="mt-auto hidden flex-wrap gap-2 pt-2 md:flex">
                  {s.tags.map((t) => <li key={t} className="rounded-full border border-white/20 px-3 py-1.5 text-[13px] text-sand">{t}</li>)}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Featured event first, then the other events */}
      {slides.length > 0 && (
        <section className="hidden px-8 pt-6 md:block">
          <div className="mx-auto max-w-[86rem]">
            <EventScroller>
              {slides.map(({ event, label }) => <EventSlide key={event.slug} event={event} featured={event === e} label={label} pastorPhoto={pastor.photo} />)}
            </EventScroller>
          </div>
        </section>
      )}

      {/* Latest sermons */}
      {latest.length > 0 && (
        <section className="wrap flex flex-col gap-3.5 pt-9 max-md:px-4 md:gap-10 md:pt-14 md:pb-24">
          <div className="flex items-end justify-between gap-4 max-md:items-baseline max-md:px-1">
            <div className="flex flex-col gap-3">
              <p className="eyebrow max-md:hidden">Listen again</p>
              <h2 className="h-section max-md:text-lg">Latest sermons</h2>
            </div>
            <Link href="/sermons" className="text-[13px] font-bold text-gold md:text-base"><span className="md:hidden">See all</span><span className="inline-flex items-center gap-2 max-md:hidden">All sermons<Icon name="arrow" size={16} /></span></Link>
          </div>
          <ul className="hidden grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-6 md:grid">
            {latest.map((s, i) => (
              <li key={s.id} className="flex flex-col gap-4 overflow-hidden rounded-[20px] bg-panel p-6">
                <div className="relative -mx-6 -mt-6 aspect-4/3">
                  <Image src={s.image} alt="" fill sizes="33vw" className="object-cover object-top" />
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[13px] font-semibold text-muted">{s.dateLabel}</span>
                  <PlayButton items={latest} index={i} className="round-play size-12" />
                </div>
                <span className="font-display text-[19px] font-semibold leading-tight">{s.title}</span>
                <span className="text-sm font-semibold text-gold">{s.service} · {s.preacher}</span>
              </li>
            ))}
          </ul>
          <ul className="divide-y divide-white/5 rounded-[22px] bg-panel p-1.5 md:hidden">
            {latest.map((s, i) => (
              <li key={s.id} className="flex items-center gap-3 p-2.5">
                <Image src={s.image} alt="" width={52} height={52} className="size-[52px] rounded-xl object-cover" />
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-[15px] font-semibold">{s.title}</span>
                  <span className="text-xs text-muted">{s.series ? `${s.seriesTitle} · Part ${s.part}` : s.service} · {s.dayLabel}</span>
                </span>
                <PlayButton items={latest} index={i} className="round-play size-10" size={14} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Phone-only: series rail */}
      {series.length > 0 && (
        <section className="flex flex-col gap-3.5 pt-9 md:hidden">
          <h2 className={`${mobileHeading} px-5`}>Sermon series</h2>
          <div className="rail snap-x">
            {series.map((s) => (
              <Link key={s.slug} href={`/sermons/series/${s.slug}`} className="flex shrink-0 basis-40 snap-start flex-col gap-2">
                <Image src={s.image || "/images/worship.jpg"} alt="" width={160} height={200} className="h-[200px] w-40 rounded-[18px] object-cover" />
                <span className="text-sm font-bold">{s.title}</span>
                <span className="-mt-1 text-xs text-muted">{sermons.filter((m) => m.series === s.slug).length || "Coming soon"}{sermons.some((m) => m.series === s.slug) && " messages"}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {shorts.length > 0 && <div className="max-md:order-first"><Shorts shorts={shorts} /></div>}

      <GalleryRow />

      {/* Pastor */}
      <section className="hidden bg-panel md:block">
        <div className="wrap flex flex-wrap items-center gap-14 py-24">
          <Image src={pastor.photo} alt="Pastor BB Gilord" width={400} height={500} className="aspect-4/5 w-full max-w-[400px] rounded-[20px] object-cover object-[center_20%]" />
          <div className="flex min-w-0 flex-[1_1_480px] flex-col gap-5">
            <p className="eyebrow">Lead pastor</p>
            <h2 className="h-section">Pastor BB Gilord</h2>
            <p className="max-w-3xl text-lg leading-[1.7] text-sand">Pastor Gilord Bortey leads {church.name} and hosts The Jesus Master Class, Gethsemane Experience and Voices in the Night at the {church.tagline}.</p>
            {word && <p className="max-w-3xl whitespace-pre-line text-lg leading-[1.7] text-muted">{word}</p>}
            <Link href="/about" className="inline-flex items-center gap-2 self-start font-bold text-gold">About our church<Icon name="arrow" size={16} /></Link>
          </div>
        </div>
      </section>

      {/* Visit + give */}
      <section className="wrap hidden grid-cols-[repeat(auto-fit,minmax(320px,1fr))] gap-6 py-24 md:grid">
        <div className="flex flex-col gap-4 rounded-3xl bg-gold p-10 text-ink">
          <h2 className="display text-[32px] leading-[1.1]">Visit us</h2>
          <p className="flex gap-3 text-lg leading-relaxed"><Icon name="pin" className="mt-1.5" /><span>The {church.tagline}<br />{church.address}</span></p>
          <p className="flex gap-3 leading-relaxed"><Icon name="phone" className="mt-1" />{church.phones.join(" · ")}</p>
          <a href={church.directionsUrl} className="btn-dark mt-2 self-start"><Icon name="directions" size={16} />Get directions</a>
        </div>
        <div className="flex flex-col gap-4 rounded-3xl bg-ember p-10 text-white">
          <h2 className="display text-[32px] leading-[1.1]">Give</h2>
          <p className="font-serif text-[22px] leading-snug italic">“God loveth a cheerful giver.”</p>
          <p className="text-[15px] font-semibold">2 Corinthians 9:7 (KJV)</p>
          <div className="mt-2 flex flex-wrap gap-3">
            <Link href="/give" className="btn bg-white text-ink">Give online</Link>
            <Link href="/give#partner" className="btn border border-white">Become a partner</Link>
          </div>
        </div>
      </section>

      {/* Phone-only: partner + visit */}
      <section className="flex flex-col gap-4 px-4 pt-9 md:hidden">
        <div className="flex flex-col gap-3 rounded-3xl bg-gold p-6 text-ink">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em]">Partnership</p>
          <h2 className="display text-xl leading-tight">Partner with the ministry</h2>
          <p className="text-sm leading-relaxed">Stand with {church.name} through regular giving — monthly, quarterly or yearly.</p>
          <div className="flex gap-2.5 pt-1">
            <Link href="/give#partner" className="btn-dark h-12 flex-1 px-3 text-sm">Become a partner</Link>
            <Link href="/give" className="btn-outline-dark h-12 w-24 px-3 text-sm font-bold">Give</Link>
          </div>
        </div>
        <div className="flex flex-col gap-3.5 rounded-3xl bg-panel p-6">
          <h2 className={mobileHeading}>Visit us</h2>
          <p className="text-[15px] leading-normal text-sand">The {church.tagline}<br />{church.address}</p>
          <div className="flex gap-2.5">
            {church.phones.map((p) => (
              <a key={p} href={telHref(p)} className="btn h-12 flex-1 gap-1.5 bg-ink px-2 text-[13px]"><Icon name="phone" size={14} />{localPhone(p)}</a>
            ))}
          </div>
          <a href={church.directionsUrl} className="btn-ghost h-12 text-sm">Get directions</a>
        </div>
      </section>
      </div>
    </>
  );
}

function EventSlide({ event: e, featured, label, pastorPhoto }: { event: ChurchEvent; featured: boolean; label: { date: string } | null; pastorPhoto: string }) {
  const nights = nightsOf(e.startsAt, e.endsAt);
  const days = nights.map((n) => dayDate(n).replace(",", "").split(" "));
  // "Sun 6 · Mon 7 · Tue 8 Dec"
  const nightList = days.map(([w, d], i) => `${w} ${d}${i === days.length - 1 ? ` ${dayDate(nights[i]).split(" ").pop()}` : ""}`).join(" · ");
  const people = ([["Host", e.host, e.host.includes("Gilord") ? pastorPhoto : ""], ["Guest", e.guest, e.guestPhoto]] as const).filter(([, name]) => name);

  return (
    <div className="relative overflow-hidden rounded-[32px] border border-gold/25 bg-panel">
      {e.flyer && <Image src={e.flyer} alt="" aria-hidden fill sizes="100vw" className="object-cover object-[center_80%] opacity-20 blur-[2px]" />}
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,#131726_0%,rgba(19,23,38,0.92)_45%,rgba(19,23,38,0.55)_100%)]" />
      <div className="relative flex h-full flex-wrap items-center gap-14 p-8 lg:p-16">
        <div className="flex min-w-0 flex-[1_1_520px] flex-col gap-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className={`badge self-center px-3.5 py-[7px] ${label ? "bg-ember text-white" : "bg-cream/15 text-sand"}`}>{featured ? "Featured event" : label ? "Upcoming event" : "Past event"}</span>
            {label && <span className="text-[13px] font-bold uppercase tracking-[0.16em] text-gold">{label.date}</span>}
          </div>
          <div className="flex flex-col gap-2.5">
            <h2 className="display text-[clamp(30px,3.6vw,52px)] font-extrabold leading-[1.05]">{e.title}</h2>
            {e.theme && <p className="font-serif text-[26px] leading-snug text-gold italic">{e.theme} <span className="font-sans text-sm font-semibold text-muted not-italic">{e.scripture}</span></p>}
          </div>
          {label && <Countdown to={e.startsAt} seconds />}
          <ul className="flex flex-wrap gap-2">
            {[label ? nightList : ordinalRange(e.startsAt, e.endsAt), e.timeLabel.replace("each night", "nightly"), e.venue].filter(Boolean).map((v) => (
              <li key={v} className="rounded-full bg-cream/10 px-4 py-2.5 text-sm font-semibold">{v}</li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-6 pt-1">
            {people.map(([role, name, photo]) => (
              <div key={role} className="flex items-center gap-3">
                {photo
                  ? <Image src={photo} alt="" width={48} height={48} className="size-12 rounded-full border-2 border-gold object-cover object-[center_25%]" />
                  : <span aria-hidden className="size-12 rounded-full border-2 border-dashed border-cream/40" />}
                <span className="flex flex-col gap-0.5"><span className="label-caps text-[11px] text-muted">{role}</span><span className="font-bold">{name}</span></span>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link href={`/events/${e.slug}`} className="btn-gold">Event details<Icon name="arrow" /></Link>
            <a href={telHref(callPhone)} className="btn-ghost gap-2 px-6"><Icon name="phone" size={16} />{localPhone(callPhone)}</a>
          </div>
        </div>
        {e.flyer && <Image src={e.flyer} alt={`${e.title} flyer`} width={360} height={509} sizes="360px" className="h-auto w-full max-w-[360px] rotate-2 rounded-[20px] shadow-[0_30px_70px_rgba(0,0,0,0.55)]" />}
      </div>
    </div>
  );
}
