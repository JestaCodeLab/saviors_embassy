"use client";

import { useActionState, useState } from "react";
import { give } from "@/app/give/actions";
import { givingTypes } from "@/lib/church";
import type { Giving } from "@/lib/types";

const METHODS = [["momo", "Mobile Money"], ["bank", "Bank transfer"], ["online", "Card / online"]] as const;

export function GivePanel({ giving: g, placeholders }: { giving: Giving; placeholders: boolean }) {
  const [method, setMethod] = useState<(typeof METHODS)[number][0]>("momo");
  const [error, action, pending] = useActionState(give, "");
  // Controlled so entries survive a failed submit.
  const [kind, setKind] = useState(givingTypes[0]);
  const [amount, setAmount] = useState("");
  const [email, setEmail] = useState("");
  const v = (value: string, placeholder: string) => value || (placeholders ? placeholder : "—");

  const details: [string, string][] =
    method === "momo"
      ? [["Network", v(g.momoNetwork, "[MoMo network]")], ["Number", v(g.momoNumber, "[MoMo number]")], ["Account name", v(g.momoName, "[Account name]")], ["Reference", "Your name + giving type"]]
      : [["Bank", v(g.bankName, "[Bank name]")], ["Branch", v(g.bankBranch, "[Branch]")], ["Account name", v(g.bankAccountName, "[Account name]")], ["Account number", v(g.bankAccountNumber, "[Account number]")]];

  return (
    <div className="flex min-w-0 flex-[1_1_520px] flex-col gap-6">
      <div role="tablist" aria-label="Ways to give" className="flex gap-1 self-stretch rounded-full bg-ink p-1.5 md:gap-2 md:self-start">
        {METHODS.map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={method === id} onClick={() => setMethod(id)}
            className="flex-1 rounded-full px-2 py-3 text-[13px] font-medium text-sand aria-selected:bg-gold aria-selected:font-bold aria-selected:text-ink md:flex-none md:px-5 md:text-[15px]">
            {label}
          </button>
        ))}
      </div>
      {method !== "online" ? (
        <div className="flex flex-col gap-4 rounded-[20px] bg-ink p-7">
          <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-gold">{METHODS.find(([id]) => id === method)![1]}</p>
          <dl className="grid grid-cols-2 gap-4">
            {details.map(([k, val]) => (
              <div key={k}><dt className="text-[13px] text-muted">{k}</dt><dd className="mt-1 text-base font-semibold break-words md:text-lg">{val}</dd></div>
            ))}
          </dl>
        </div>
      ) : (
        <form action={action} className="flex flex-col gap-5 rounded-[20px] bg-ink p-7">
          <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-gold">Give online</p>
          <input type="hidden" name="kind" value={kind} />
          <div role="group" aria-label="Giving type" className="flex flex-wrap gap-2">
            {givingTypes.map((k) => (
              <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}
                className="rounded-full border border-cream/25 px-[18px] py-3 text-sm font-medium text-sand aria-pressed:border-cream aria-pressed:bg-cream aria-pressed:font-semibold aria-pressed:text-ink">{k}</button>
            ))}
          </div>
          <label className="flex flex-col gap-2 text-sm font-semibold text-sand">Amount (GH₵)
            <input name="amount" type="number" min="1" step="0.01" inputMode="decimal" required placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} className="field text-xl" />
          </label>
          <label className="flex flex-col gap-2 text-sm font-semibold text-sand">Email (for your receipt)
            <input name="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field" />
          </label>
          {error && <p role="alert" className="text-gold">{error}</p>}
          <button disabled={pending} className="btn-gold self-start disabled:opacity-60 max-md:self-stretch">
            {pending ? "Opening Paystack…" : `Give ${amount ? `GH₵${amount} ` : ""}· ${kind}`}
          </button>
        </form>
      )}
    </div>
  );
}
