import type { Metadata } from "next";
import { GivePanel } from "@/components/give-form";
import { Icon } from "@/components/icons";
import { MobileGive } from "@/components/mobile-give";
import { church, ph, services, telHref } from "@/lib/church";
import { getContent } from "@/lib/content";

export const metadata: Metadata = { title: "Give & Connect" };

const caps = "text-xs font-bold uppercase tracking-[0.18em] text-ember";

export default async function Give() {
  const { giving: g } = await getContent();
  const word = ph(church.about.partnerWord, "[A word from Pastor BB Gilord to partners.]");
  const benefits = ["Give monthly, quarterly or yearly — any amount", ph("", "[Partner benefit — e.g. what partners receive]"), ph("", "[Partner benefit]")].filter(Boolean);

  return (
    <>
      <MobileGive giving={g} placeholders={process.env.HIDE_PLACEHOLDERS !== "true"} />

      <div className="max-md:hidden">
      <section className="wrap flex flex-col gap-4 pt-6 pb-4 md:pt-20 md:pb-12">
        <p className="eyebrow max-md:hidden">Give &amp; connect</p>
        <h1 className="h-page max-md:text-[28px]"><span className="max-md:hidden">Give, partner &amp; visit</span><span className="md:hidden">Give</span></h1>
      </section>

      <section className="wrap max-md:px-4 md:pb-24">
        <div className="flex flex-wrap gap-6 rounded-3xl bg-panel p-4 md:gap-12 md:rounded-[28px] md:p-12">
          <div className="flex min-w-0 flex-[1_1_360px] flex-col gap-4 max-md:order-1 max-md:items-center max-md:text-center">
            <h2 className="display text-[38px] leading-[1.1] max-md:hidden">Give</h2>
            <p className="max-w-xl font-serif text-base leading-snug text-gold italic md:text-[22px]">“Every man according as he purposeth in his heart, so let him give; not grudgingly, or of necessity: for God loveth a cheerful giver.”</p>
            <p className="text-sm font-semibold text-muted">2 Corinthians 9:7 (KJV)</p>
          </div>
          <GivePanel giving={g} placeholders={process.env.HIDE_PLACEHOLDERS !== "true"} />
        </div>
      </section>

      <section id="partner" className="bg-gold text-ink max-md:mx-4 max-md:mt-9 max-md:rounded-3xl">
        <div className="wrap flex flex-wrap gap-8 py-6 max-md:px-6 md:gap-14 md:py-24">
          <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-5">
            <p className="eyebrow font-bold text-ink max-md:text-[11px]">Partnership programme</p>
            <h2 className="h-feature max-w-xl max-md:text-xl">Partner with the ministry</h2>
            <p className="text-sm leading-[1.7] md:text-lg">Partners stand with {church.name} through regular giving, helping to carry the work of the gospel, our services, outreach and programmes like YAT Summit.</p>
            {word && <p className="text-sm leading-[1.7] md:text-lg">{word}</p>}
            <ul className="flex flex-col gap-3.5">
              {benefits.map((b) => <li key={b} className="flex items-start gap-3 text-sm md:text-[17px]"><Icon name="check" size={22} />{b}</li>)}
            </ul>
          </div>
          {/* Registration happens in the church's partner app. */}
          <div className="flex min-w-0 flex-[1_1_300px] flex-col justify-center gap-5 self-stretch rounded-[28px] bg-ink p-6 text-cream md:p-10">
            <h3 className="display text-[22px]">Become a partner</h3>
            <p className="leading-relaxed text-sand">Register in our partnership app and choose how often you would like to give.</p>
            <ul className="flex flex-wrap gap-2">
              {["Monthly", "Quarterly", "Yearly"].map((f) => <li key={f} className="rounded-full border border-cream/25 px-5 py-3 text-[15px] text-sand">{f}</li>)}
            </ul>
            {g.partnerUrl
              ? <a href={g.partnerUrl} className="btn-gold self-start">Register as a partner<Icon name="external" /></a>
              : <p className="font-semibold text-gold">Partner registration opens soon.</p>}
          </div>
        </div>
      </section>

      <section id="visit" className="wrap flex scroll-mt-20 flex-col gap-8 pt-9 max-md:px-4 md:py-24">
        <div className="flex flex-col gap-3 max-md:px-1">
          <p className="eyebrow max-md:hidden">Find us</p>
          <h2 className="h-section max-md:text-lg">Visit us</h2>
        </div>
        <div className="flex flex-wrap gap-6 max-md:gap-0">
          <a href={church.directionsUrl} className="flex min-h-48 flex-[1_1_480px] flex-col items-center justify-center gap-3 border border-dashed border-cream/30 bg-panel text-sm text-muted max-md:rounded-t-3xl md:rounded-[28px]">
            <Icon name="pin" size={32} className="text-gold" />Open the {church.tagline} in Google Maps
          </a>
          <div className="flex min-w-0 flex-[1_1_340px] flex-col gap-6 bg-paper p-6 text-ink max-md:rounded-b-3xl md:rounded-[28px] md:p-10">
            <div className="flex flex-col items-start gap-2.5">
              <p className={caps}>Address</p>
              <p className="text-xl font-semibold leading-snug">The {church.tagline}<br />{church.address}</p>
              <a href={church.directionsUrl} className="btn-dark mt-2 px-6 py-3.5 text-[15px] max-md:self-stretch"><Icon name="directions" size={16} />Get directions</a>
            </div>
            <div className="flex flex-col gap-2.5 border-t border-ink/15 pt-6">
              <p className={caps}>Service times</p>
              <p className="leading-[1.7]">{services.map((s) => <span key={s.name} className="block">{s.footer} — {s.name}</span>)}</p>
            </div>
            <div className="flex flex-col gap-2.5 border-t border-ink/15 pt-6">
              <p className={caps}>Call us</p>
              {church.phones.map((p) => <a key={p} href={telHref(p)} className="flex items-center gap-3 text-xl font-bold"><Icon name="phone" size={20} />{p}</a>)}
            </div>
          </div>
        </div>
      </section>
      </div>
    </>
  );
}
