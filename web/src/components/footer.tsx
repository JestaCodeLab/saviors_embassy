import Image from "next/image";
import Link from "next/link";
import { Icon } from "./icons";
import { church, nav, ph, services, telHref } from "@/lib/church";

const heading = "mb-1 text-[13px] font-bold uppercase tracking-[0.18em] text-cream";

export function Footer() {
  const year = 2026;
  return (
    <footer className="mt-9 border-t border-white/10 bg-night text-sand md:mt-0">
      <div className="wrap flex flex-col gap-10 pt-10 pb-6 md:gap-12 md:pt-[72px] md:pb-8">
        <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-[repeat(auto-fit,minmax(220px,1fr))] md:gap-10">
          <div className="flex flex-col gap-4">
            <Image src="/images/logo.png" alt={`${church.name} logo`} width={88} height={88} />
            <p className="display max-w-52 text-lg tracking-[0.03em] text-cream">{church.name}</p>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">{church.tagline}</p>
          </div>
          <div className="flex flex-col gap-3 text-[15px] leading-relaxed">
            <h2 className={heading}>Services</h2>
            {services.map((s) => <p key={s.name}>{s.footer}<br /><span className="text-muted">{s.name}</span></p>)}
          </div>
          <div className="flex flex-col gap-3 text-[15px] leading-relaxed">
            <h2 className={heading}>Visit &amp; call</h2>
            <p className="flex gap-2"><Icon name="pin" size={15} className="mt-1 text-gold" /><span>The {church.tagline}<br />{church.address}</span></p>
            {church.phones.map((p) => <a key={p} href={telHref(p)} className="flex items-center gap-2"><Icon name="phone" size={15} className="text-gold" />{p}</a>)}
          </div>
          <div className="flex flex-col gap-3 text-[15px]">
            <h2 className={heading}>Explore</h2>
            {nav.slice(1).map((l) => <Link key={l.href} href={l.href}>{l.href === "/about" ? "About us" : l.label}</Link>)}
          </div>
        </div>
        <div className="flex flex-wrap justify-between gap-3 border-t border-white/10 pt-6 text-xs text-[#9c9990] md:text-[13px]">
          <span>© {year} {church.name} · {church.tagline}</span>
          <span className="flex flex-wrap gap-4">
            {church.socials.length ? church.socials.map((s) => <a key={s.url} href={s.url}>{s.label}</a>) : ph("", "[Social media links]")}
          </span>
        </div>
      </div>
    </footer>
  );
}
