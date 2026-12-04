"use client";

import { useActionState, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { give } from "@/app/give/actions";
import { church, givingTypes, localPhone, telHref } from "@/lib/church";
import type { Giving } from "@/lib/types";
import { Icon } from "./icons";

type Method = "momo" | "bank" | "card";

const watchHash = (fn: () => void) => {
  addEventListener("hashchange", fn);
  return () => removeEventListener("hashchange", fn);
};

export function MobileGive({ giving: g, placeholders }: { giving: Giving; placeholders: boolean }) {
  const hash = useSyncExternalStore(watchHash, () => location.hash, () => "");
  const [picked, setTab] = useState<"give" | "partner" | null>(null);
  const tab = picked ?? (hash === "#partner" ? "partner" : "give");
  const visit = useRef<HTMLElement>(null);

  const [kind, setKind] = useState(givingTypes[0]);
  const [amount, setAmount] = useState("");
  const [email, setEmail] = useState("");
  const [method, setMethod] = useState<Method>("momo");
  // Paystack needs an email; it is asked for only once the visitor taps Give.
  const [askEmail, setAskEmail] = useState(false);
  const [showBank, setShowBank] = useState(false);
  const [error, action, pending] = useActionState(give, "");

  useEffect(() => {
    if (location.hash === "#visit" && matchMedia("(width < 48rem)").matches) visit.current?.scrollIntoView();
  }, []);

  const detail = (parts: string[], placeholder: string) =>
    parts.every(Boolean) ? parts.join(" · ") : placeholders ? placeholder : "Details coming soon";
  const methods: [Method, string, string][] = [
    ["momo", "Mobile Money", detail([g.momoNetwork, g.momoNumber], "[MoMo network] · [MoMo number]")],
    ["bank", "Bank transfer", detail([g.bankName, g.bankAccountNumber], "[Bank name] · [Account number]")],
    ["card", "Card", "Visa / Mastercard"],
  ];
  const bankRows = [["Bank", g.bankName], ["Branch", g.bankBranch], ["Account name", g.bankAccountName], ["Account number", g.bankAccountNumber]].filter(([, v]) => v);

  function onSubmit(e: React.FormEvent) {
    if (method === "bank") {
      e.preventDefault();
      setShowBank(true);
    } else if (!askEmail) {
      e.preventDefault();
      setAskEmail(true);
    }
  }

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
          <form action={action} onSubmit={onSubmit} className="flex flex-col gap-4 rounded-3xl bg-panel p-5">
            <input type="hidden" name="kind" value={kind} />
            <input type="hidden" name="channel" value={method === "card" ? "card" : "mobile_money"} />
            <div role="group" aria-label="Giving type" className="flex gap-2 overflow-x-auto [scrollbar-width:none]">
              {givingTypes.map((k) => (
                <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}
                  className="h-10 shrink-0 rounded-full border border-cream/20 px-3.5 text-[13px] font-medium text-sand aria-pressed:border-cream aria-pressed:bg-cream aria-pressed:font-semibold aria-pressed:text-ink">{k}</button>
              ))}
            </div>
            <label className="flex flex-col items-center gap-1.5 pt-[18px] pb-2 text-xs font-semibold uppercase tracking-[0.12em] text-muted">
              Amount (GH₵)
              <input name="amount" type="number" min="1" step="0.01" inputMode="decimal" required={method !== "bank"} placeholder="0" value={amount} onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-transparent text-center font-display text-5xl font-bold text-cream outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none" />
            </label>
            <div role="radiogroup" aria-label="Pay with" className="flex flex-col gap-2">
              {methods.map(([id, label, sub]) => {
                const on = method === id;
                return (
                  <button key={id} type="button" role="radio" aria-checked={on} onClick={() => { setMethod(id); setShowBank(false); }}
                    className={`flex items-center gap-3 rounded-2xl border px-4 py-3.5 text-left ${on ? "border-gold bg-gold/10" : "border-white/10"}`}>
                    <span aria-hidden className={`size-[18px] shrink-0 rounded-full ${on ? "border-[5px] border-gold" : "border-2 border-[#9c9990]"}`} />
                    <span className="flex flex-1 flex-col gap-0.5">
                      <span className={`text-[15px] ${on ? "font-bold" : "font-semibold"}`}>{label}</span>
                      <span className="text-xs text-muted">{sub}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            {askEmail && method !== "bank" && (
              <label className="flex flex-col gap-1.5 text-[13px] font-semibold text-sand">Email (for your receipt)
                <input name="email" type="email" required autoFocus autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field bg-ink text-base" />
              </label>
            )}
            {showBank && method === "bank" && (
              <dl role="status" className="flex flex-col gap-2 rounded-2xl bg-ink p-4 text-sm">
                {bankRows.length
                  ? bankRows.map(([k, v]) => <div key={k} className="flex justify-between gap-3"><dt className="text-muted">{k}</dt><dd className="font-semibold">{v}</dd></div>)
                  : <div className="text-muted">Bank details coming soon.</div>}
                <div className="text-muted">Use your name and “{kind}” as the reference.</div>
              </dl>
            )}
            {error && <p role="alert" className="text-sm text-gold">{error}</p>}
            <button disabled={pending} className="h-[54px] rounded-full bg-gold text-base font-bold text-ink disabled:opacity-60">
              {pending ? "Opening Paystack…" : `Give ${amount ? `GH₵${amount} ` : ""}· ${kind}`}
            </button>
          </form>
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
          <a href={church.directionsUrl} className="flex h-[180px] flex-col items-center justify-center gap-2 border-b border-dashed border-cream/20 text-[13px] text-muted">
            <Icon name="pin" size={30} className="text-gold" />Open in Google Maps
          </a>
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
