"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { church, localPhone, nav, services, telHref } from "@/lib/church";
import { Icon, type IconName } from "./icons";

const isActive = (path: string, href: string) => (href === "/" ? path === "/" : path.startsWith(href));
// Sermon series pages have their own artwork header on phones.
const immersive = (path: string) => /^\/sermons\/series\/.+/.test(path);

export function Header({ loginUrl }: { loginUrl: string }) {
  const path = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const hide = immersive(path) ? "max-md:hidden" : "";
  return (
    <>
      <header className={`sticky top-0 z-20 border-b border-white/10 bg-ink/95 md:static ${hide}`}>
        <div className="wrap flex h-16 items-center justify-between gap-4 max-md:px-4 md:h-auto md:gap-6 md:py-3">
          <Link href="/" className="flex items-center gap-2.5 md:gap-3">
            <Image src="/images/logo.png" alt={`${church.name} logo`} width={56} height={56} className="size-[38px] md:size-14" />
            <span className="flex flex-col gap-0.5 md:gap-[3px] md:border-l md:border-white/15 md:pl-3">
              <span className="display text-xs leading-tight tracking-[0.04em] md:text-[15px]">{church.name}</span>
              <span className="text-[9px] font-bold uppercase tracking-[0.22em] text-gold md:text-[11px] md:font-semibold md:tracking-[0.24em]">{church.tagline}</span>
            </span>
          </Link>
          <nav aria-label="Main" className="hidden gap-0.5 rounded-full border border-white/5 bg-panel p-[5px] xl:flex">
            {nav.map((l) => (
              <Link key={l.href} href={l.href === "/give" ? "/give#partner" : l.href} aria-current={isActive(path, l.href) ? "page" : undefined}
                className="rounded-full px-[18px] py-2.5 text-sm font-medium text-sand aria-[current=page]:bg-gold aria-[current=page]:font-bold aria-[current=page]:text-ink">
                {l.href === "/give" ? "Partner" : l.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2.5">
            <Link href="/give" className="hidden items-center gap-2 rounded-full border border-cream/25 px-[18px] py-3 text-sm font-semibold md:flex">
              <Icon name="heart" size={16} className="text-gold" />Give
            </Link>
            {loginUrl && (
              <a href={loginUrl} className="hidden items-center gap-2 rounded-full bg-cream px-5 py-3 text-sm font-bold text-ink md:flex">
                <Icon name="login" size={16} />Login
              </a>
            )}
            <button type="button" aria-label="Open menu" onClick={() => menu.current?.showModal()} className="grid size-11 place-items-center rounded-full bg-panel xl:hidden">
              <Icon name="menu" size={20} />
            </button>
          </div>
        </div>
      </header>

      <dialog ref={menu} aria-label="Menu" className="m-0 h-dvh max-h-none w-screen max-w-none bg-ink text-cream">
        <div className="mx-auto flex min-h-full max-w-lg flex-col">
          <div className="flex h-16 items-center justify-between px-4">
            <Image src="/images/logo.png" alt={`${church.name} logo`} width={44} height={44} />
            <button type="button" aria-label="Close menu" onClick={() => menu.current?.close()} className="grid size-11 place-items-center rounded-full bg-panel">
              <Icon name="close" size={20} />
            </button>
          </div>
          <nav aria-label="Menu" className="flex flex-col px-6 pt-6">
            {nav.map((l) => (
              <Link key={l.href} href={l.href} onClick={() => menu.current?.close()} aria-current={isActive(path, l.href) ? "page" : undefined}
                className="display flex items-center justify-between border-b border-white/10 py-3.5 text-base aria-[current=page]:text-gold">
                {l.href === "/give" ? "Give & Partner" : l.label}
                <Icon name="right" size={18} />
              </Link>
            ))}
          </nav>
          <section className="mx-4 mt-auto flex flex-col gap-2.5 rounded-3xl bg-panel p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-gold">Service times</p>
            <p className="text-sm leading-7 text-sand">
              {["Sun 7AM", "Tue 6PM", "Last Fri 8PM"].map((t, i) => <span key={t} className="block">{t} · {services[i].name}</span>)}
            </p>
          </section>
          <div className="flex gap-2 px-4 pt-3 pb-7">
            {/* With a Login link, it takes the second number's place. */}
            {church.phones.slice(0, loginUrl ? 1 : 2).map((phone, i) => (
              <a key={phone} href={telHref(phone)} className={`${i ? "btn-ghost" : "btn-gold"} h-[50px] flex-1 px-2 text-[13px]`}>{i ? "" : "Call "}{localPhone(phone)}</a>
            ))}
            {loginUrl && <a href={loginUrl} className="btn-ghost h-[50px] flex-1 px-2 text-[13px]"><Icon name="login" size={16} />Login</a>}
          </div>
        </div>
      </dialog>
    </>
  );
}

const tabs: [string, string, IconName][] = [["/", "Home", "home"], ["/sermons", "Sermons", "headphones"], ["/events", "Events", "calendar"], ["/give", "Give", "heart"]];

export function MobileNav() {
  const path = usePathname();
  return (
    <nav aria-label="Mobile" className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-white/10 bg-ink/95 px-3 pt-2 pb-[max(12px,env(safe-area-inset-bottom))] md:hidden">
      {tabs.map(([href, label, icon]) => (
        <Link key={href} href={href} aria-current={isActive(path, href) ? "page" : undefined}
          className="flex flex-col items-center gap-1 py-1.5 text-[11px] font-semibold text-muted aria-[current=page]:font-bold aria-[current=page]:text-gold">
          <Icon name={icon} size={22} />
          {label}
        </Link>
      ))}
    </nav>
  );
}
