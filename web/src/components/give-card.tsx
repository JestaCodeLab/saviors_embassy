"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { give } from "@/app/give/actions";
import { givingTypes, quickAmounts } from "@/lib/church";
import type { Giving } from "@/lib/types";
import { Icon, type IconName } from "./icons";

type Method = "mobile_money" | "card" | "bank";

const step = "label-caps mb-2.5 block text-muted";
// One swipeable row on phones; wraps on wider screens.
const row = "flex gap-2 overflow-x-auto [scrollbar-width:none] md:flex-wrap";
const chip = "shrink-0 whitespace-nowrap rounded-full border border-cream/20 px-4 py-2.5 text-sm font-medium text-sand aria-pressed:border-gold aria-pressed:bg-gold aria-pressed:font-bold aria-pressed:text-ink";

export function GiveCard({ giving: g }: { giving: Giving }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  // "starting": creating the payment. "open": Paystack's popup is on screen.
  const [stage, setStage] = useState<"idle" | "starting" | "open">("idle");
  const pending = stage !== "idle";
  // Controlled so entries survive a failed submit.
  const [kind, setKind] = useState(givingTypes[0]);
  const [amount, setAmount] = useState("");
  const [email, setEmail] = useState("");
  const [method, setMethod] = useState<Method>("mobile_money");
  const [copied, setCopied] = useState(false);

  // Bank transfer is offered only once the account details have been entered.
  const hasBank = !!(g.bankName && g.bankAccountNumber);
  const methods: [Method, string, IconName][] = [
    ["mobile_money", "Mobile Money", "mobile"],
    ["card", "Card", "card"],
    ...(hasBank ? [["bank", "Bank transfer", "bank"] as [Method, string, IconName]] : []),
  ];
  const bankRows = [["Bank", g.bankName], ["Branch", g.bankBranch], ["Account name", g.bankAccountName], ["Account number", g.bankAccountNumber]].filter(([, v]) => v);

  async function pay(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending || method === "bank") return;
    const form = new FormData(e.currentTarget);
    setError("");
    setNotice("");
    setStage("starting");
    try {
      const result = await give(form);
      if ("error" in result) {
        setError(result.error);
        setStage("idle");
        return;
      }
      try {
        // Loaded only when needed; it touches the browser as soon as it is imported.
        const { default: PaystackPop } = await import("@paystack/inline-js");
        new PaystackPop().resumeTransaction(result.accessCode, {
          onLoad: () => setStage("open"),
          // The thank-you page checks the payment with Paystack before saying it arrived.
          onSuccess: ({ reference }) => router.push(`/give/thanks?reference=${encodeURIComponent(reference)}`),
          onCancel: () => {
            setStage("idle");
            setNotice("Payment window closed. You have not been charged unless you approved a prompt.");
          },
          onError: () => location.assign(result.url),
        });
      } catch {
        // If the popup cannot run (blocked or offline script), use Paystack's page.
        location.assign(result.url);
      }
    } catch {
      setError("We couldn’t start the payment. Please check your connection and try again.");
      setStage("idle");
    }
  }

  async function copyAccount() {
    await navigator.clipboard?.writeText(g.bankAccountNumber);
    setCopied(true);
  }

  return (
    <form onSubmit={pay} className="flex flex-col gap-6">
      <input type="hidden" name="kind" value={kind} />
      {stage === "starting" && (
        <div role="status" className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-ink/95 p-6 text-center">
          <Icon name="spinner" size={44} className="animate-spin text-gold" />
          <p className="display text-xl">Opening Paystack</p>
          <p className="max-w-xs text-sm text-muted">Please don&apos;t close or refresh this page.</p>
        </div>
      )}
      <input type="hidden" name="channel" value={method} />

      <fieldset className="min-w-0">
        <legend className={step}>Giving type</legend>
        <div className={row}>
          {givingTypes.map((k) => <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className={chip}>{k}</button>)}
        </div>
      </fieldset>

      <fieldset>
        <legend className={step}>Pay with</legend>
        <div role="radiogroup" aria-label="Pay with" className={`grid gap-2 ${methods.length > 2 ? "grid-cols-3" : "grid-cols-2"}`}>
          {methods.map(([id, label, icon]) => (
            <button key={id} type="button" role="radio" aria-checked={method === id} onClick={() => setMethod(id)}
              className="flex min-h-20 flex-col items-center justify-center gap-2 rounded-2xl border border-white/10 bg-ink px-2 py-3 text-center text-[13px] font-medium text-sand aria-checked:border-gold aria-checked:bg-gold/10 aria-checked:font-bold aria-checked:text-cream">
              <Icon name={icon} size={22} className={method === id ? "text-gold" : "text-muted"} />
              {label}
            </button>
          ))}
        </div>
      </fieldset>

      {method === "bank" && hasBank ? (
        <div className="rounded-2xl border border-white/10 bg-ink p-5">
          <dl className="flex flex-col gap-3">
            {bankRows.map(([k, v]) => <div key={k} className="flex justify-between gap-4"><dt className="text-muted">{k}</dt><dd className="text-right font-semibold break-all">{v}</dd></div>)}
          </dl>
          <button type="button" onClick={copyAccount} className="btn-gold mt-4 w-full py-3 text-sm">
            <Icon name={copied ? "check" : "copy"} size={16} />{copied ? "Copied" : "Copy account number"}
          </button>
          <p className="mt-3 text-center text-sm text-muted">Use your name and “{kind}” as the reference.</p>
        </div>
      ) : (
        <>
          <div>
            <label className="block">
              <span className={step}>Amount</span>
              <span className="flex items-center gap-3 rounded-2xl border border-white/15 bg-ink px-5 focus-within:border-gold">
                <span className="font-display text-lg font-bold text-gold">GH₵</span>
                <input name="amount" type="number" min="1" step="0.01" inputMode="decimal" required placeholder="0" value={amount} onChange={(e) => setAmount(e.target.value)}
                  className="h-[72px] w-full min-w-0 bg-transparent font-display text-3xl font-bold outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none" />
              </span>
            </label>
            {quickAmounts.length > 0 && (
              <div role="group" aria-label="Quick amounts" className={`mt-2.5 ${row}`}>
                {quickAmounts.map((q) => <button key={q} type="button" aria-pressed={amount === q} onClick={() => setAmount(q)} className={chip}>GH₵{q}</button>)}
              </div>
            )}
          </div>

          <label className="block">
            <span className={step}>Email for your receipt</span>
            <input name="email" type="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="field h-14 bg-ink" />
          </label>

          {method === "mobile_money" && g.momoNumber && (
            <p className="text-sm text-muted">Prefer to send it yourself? {g.momoNetwork} <strong className="text-cream">{g.momoNumber}</strong>{g.momoName && ` (${g.momoName})`}. Use one way only, so you are not charged twice.</p>
          )}
          {error && <p role="alert" className="text-gold">{error}</p>}
          {notice && <p role="status" className="text-sm text-muted">{notice}</p>}
          <button disabled={pending} className="btn-gold h-14 w-full disabled:opacity-60">
            {pending ? "Opening Paystack…" : <>Give {amount && `GH₵${amount}`} · {kind}<Icon name="arrow" /></>}
          </button>
          <p className="flex items-center justify-center gap-2 text-xs text-muted"><Icon name="lock" size={13} />Secured by Paystack.</p>
        </>
      )}
    </form>
  );
}
