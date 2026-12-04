import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { GalleryRow } from "@/components/gallery-row";
import { Icon, type IconName } from "@/components/icons";
import { church, ph } from "@/lib/church";
import { getContent } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: "About", path: "/about", description: `Meet ${church.name} (${church.tagline}) and our lead pastor, Pastor Gilord Bortey.` });

const expect: [IconName, string, string][] = [
  ["music", "Worship", "Every service opens in worship, drawing near to God together."],
  ["praise", "Praise", "Lively, joyful praise — come ready to sing and celebrate."],
  ["book", "The Word", "Bible teaching from Pastor BB Gilord at the heart of every gathering."],
  ["prayer", "Prayer", "Prayer and prophetic ministry, especially on Tuesdays and our half-nights."],
];

export default async function About() {
  const { pastor } = await getContent();
  const a = church.about;
  const story = ph(a.story, "[Your church story: when and how The Saviors Embassy began, and the vision God gave for it.]");
  const bio = ph(pastor.bio, "[Pastor's biography: his calling, family and ministry journey.]");
  const beliefs = ([
    ["eye", "Our vision", ph(a.vision, "[Your vision statement.]")],
    ["target", "Our mission", ph(a.mission, "[Your mission statement.]")],
    ["book", "What we believe", ph(a.beliefs, "[Your core beliefs, in a few lines.]")],
  ] as [IconName, string, string][]).filter(([, , text]) => text);
  const ministry = ph(a.ministry, "[Choir, ushering, media, children — add the ministries members can join.]");
  const ministries: [IconName, string, string][] = [
    ["flame", "Youth · YAT", `Our youth ministry, home of the annual YAT Summit. ${ph(a.youth, "[What YAT stands for and when the youth meet.]")}`],
    ["prayer", "Prayer ministry", "Stand in the gap at Gethsemane Experience, Voices in the Night and our seasons of fasting."],
    ...(ministry ? [["users", ph("", "[Ministry name]") || "More ministries", ministry] as [IconName, string, string]] : []),
  ];

  return (
    <>
      <section className="wrap flex flex-wrap items-center gap-14 py-10 md:pt-20 md:pb-16">
        <div className="flex min-w-0 flex-[1_1_520px] flex-col gap-5">
          <p className="eyebrow">About us</p>
          <h1 className="h-page max-w-[520px]">{church.name}</h1>
          <p className="font-serif text-[28px] text-gold italic">{church.tagline}</p>
          {story && <p className="max-w-[560px] text-lg leading-[1.7] text-sand">{story}</p>}
        </div>
        <Image src="/images/logo.png" alt={`${church.name}, ${church.tagline} logo`} width={360} height={360} className="h-auto w-full max-w-[360px] max-md:mx-auto max-md:max-w-60" />
      </section>

      <div className="relative h-60 md:h-[440px]">
        <Image src="/images/worship.jpg" alt={`Members of ${church.name} in worship`} fill sizes="100vw" className="object-cover object-[center_30%]" />
      </div>

      {beliefs.length > 0 && (
        <section className="wrap grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-6 py-12 md:py-24">
          {beliefs.map(([icon, title, text]) => (
            <div key={title} className="flex flex-col gap-3 rounded-[20px] bg-panel p-9">
              <span className="grid size-12 place-items-center rounded-full bg-gold/15 text-gold"><Icon name={icon} size={22} /></span>
              <h2 className="display text-[22px] text-gold">{title}</h2>
              <p className="text-[17px] leading-[1.7] text-sand">{text}</p>
            </div>
          ))}
        </section>
      )}

      <section className="bg-paper text-ink">
        <div className="wrap flex flex-wrap items-center gap-14 py-14 md:py-24">
          <Image src={pastor.photo} alt="Pastor BB Gilord" width={460} height={460} className="aspect-square w-full max-w-[460px] rounded-[20px] object-cover object-[center_20%]" />
          <div className="flex min-w-0 flex-[1_1_460px] flex-col gap-5">
            <p className="eyebrow font-bold text-ember">Our lead pastor</p>
            <h2 className="h-section">Pastor Gilord Bortey</h2>
            <p className="font-semibold text-stone">Known to many as Pastor BB Gilord</p>
            {bio && <p className="whitespace-pre-line text-lg leading-[1.7]">{bio}</p>}
            {pastor.word && <blockquote className="whitespace-pre-line border-l-[3px] border-ember pl-5 font-serif text-xl italic leading-relaxed">{pastor.word}</blockquote>}
          </div>
        </div>
      </section>

      <section className="wrap flex flex-col gap-10 py-14 md:py-24">
        <div className="flex flex-col gap-3"><p className="eyebrow">First time?</p><h2 className="h-section">What to expect</h2></div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-6">
          {expect.map(([icon, t, d]) => (
            <div key={t} className="flex flex-col gap-2.5 border-t-[3px] border-gold pt-5">
              <span className="grid size-12 place-items-center rounded-full bg-gold/15 text-gold"><Icon name={icon} size={22} /></span>
              <h3 className="display text-[19px]">{t}</h3>
              <p className="leading-relaxed text-muted">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <GalleryRow title="Life at the Embassy" />

      <section className="bg-panel max-md:mt-9">
        <div className="wrap flex flex-col gap-10 py-14 md:py-24">
          <h2 className="h-section">Get involved</h2>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-6">
            {ministries.map(([icon, t, d]) => (
              <div key={t} className="flex flex-col gap-2.5 rounded-[20px] bg-ink p-8">
                <span className="grid size-12 place-items-center rounded-full bg-gold/15 text-gold"><Icon name={icon} size={22} /></span>
                <h3 className="display text-[19px]">{t}</h3>
                <p className="leading-relaxed text-muted">{d}</p>
              </div>
            ))}
          </div>
          <Link href="/give#visit" className="btn-gold self-start"><Icon name="users" />Join a ministry</Link>
        </div>
      </section>
    </>
  );
}
