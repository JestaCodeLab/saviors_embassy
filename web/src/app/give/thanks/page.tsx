import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { Icon, type IconName } from "@/components/icons";
import { callPhone, localPhone, telHref } from "@/lib/church";

export const metadata: Metadata = { title: "Giving status", robots: { index: false } };

export default function Thanks({ searchParams }: PageProps<"/give/thanks">) {
  return (
    <div className="wrap flex min-h-[75vh] items-center justify-center py-10 md:py-20">
      <Suspense fallback={<Card tone="wait" icon="spinner" spin title="Confirming your gift" text="This takes a few seconds. Please don’t close the page." />}>
        <Status searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

const tones = {
  good: { ring: "border-gold/40", badge: "bg-gold text-ink", glow: "rgba(242,183,5,0.18)" },
  wait: { ring: "border-white/15", badge: "bg-cream/10 text-gold", glow: "rgba(244,241,234,0.08)" },
  bad: { ring: "border-ember/50", badge: "bg-ember text-white", glow: "rgba(200,54,26,0.22)" },
};

function Card({ tone, icon, spin, title, text, rows, children }: {
  tone: keyof typeof tones; icon: IconName; spin?: boolean; title: string; text: string; rows?: [string, string][]; children?: React.ReactNode;
}) {
  const t = tones[tone];
  return (
    <section className={`w-full max-w-lg overflow-hidden rounded-[28px] border bg-panel text-center ${t.ring}`}>
      <div className="flex flex-col items-center gap-4 px-6 pt-10 pb-8 md:px-10" style={{ background: `radial-gradient(80% 100% at 50% 0%, ${t.glow}, transparent 70%)` }}>
        <span className={`grid size-20 place-items-center rounded-full ${t.badge}`}><Icon name={icon} size={36} className={spin ? "animate-spin" : ""} /></span>
        <h1 className="display text-2xl leading-tight md:text-3xl">{title}</h1>
        <p className="max-w-sm leading-relaxed text-sand">{text}</p>
      </div>
      {rows && rows.length > 0 && (
        <dl className="mx-6 flex flex-col divide-y divide-white/10 rounded-2xl bg-ink px-5 text-left text-sm md:mx-10">
          {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-4 py-3"><dt className="text-muted">{k}</dt><dd className="text-right font-semibold break-all">{v}</dd></div>)}
        </dl>
      )}
      {children && <div className="flex flex-col gap-3 p-6 md:px-10 md:pb-10">{children}</div>}
    </section>
  );
}

type Verified = {
  status: string;
  amount: number;
  reference: string;
  channel?: string;
  paid_at?: string;
  metadata?: { custom_fields?: { variable_name: string; value: string }[] };
};

const retry = (label: string) => <Link href="/give" className="btn-gold"><Icon name="heart" />{label}</Link>;
const home = <Link href="/" className="btn-ghost"><Icon name="home" />Back to home</Link>;
const call = <a href={telHref(callPhone)} className="btn-ghost"><Icon name="phone" />Call {localPhone(callPhone)}</a>;
const channels: Record<string, string> = { mobile_money: "Mobile Money", card: "Card", bank: "Bank" };

// Always ask Paystack; never trust the return address on its own.
async function Status({ searchParams }: Pick<PageProps<"/give/thanks">, "searchParams">) {
  const { reference, cancelled } = await searchParams;
  await connection();

  if (cancelled && !reference) {
    return <Card tone="wait" icon="close" title="Payment cancelled" text="You left Paystack before paying, so nothing was taken.">{retry("Try again")}{home}</Card>;
  }

  const key = process.env.PAYSTACK_SECRET_KEY;
  let data: Verified | null = null;
  if (key && typeof reference === "string") {
    const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
      headers: { Authorization: `Bearer ${key}` },
    }).catch(() => null);
    data = res?.ok ? ((await res.json()).data ?? null) : null;
  }

  const cedis = data ? `GH₵${(data.amount / 100).toFixed(2)}` : "";
  const type = data?.metadata?.custom_fields?.find((f) => f.variable_name === "giving_type")?.value;
  const rows = data
    ? ([
        ["Amount", cedis],
        ["Giving type", type ?? ""],
        ["Paid with", data.channel ? (channels[data.channel] ?? data.channel) : ""],
        ["Date", data.paid_at ? new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }).format(new Date(data.paid_at)) : ""],
        ["Reference", data.reference],
      ] as [string, string][]).filter(([, v]) => v)
    : [];

  if (data?.status === "success") {
    return (
      <Card tone="good" icon="check" title="Thank you" text={`We received your ${cedis}. God bless you.`} rows={rows}>
        <p className="font-serif text-gold italic">“God loveth a cheerful giver.” — 2 Corinthians 9:7</p>
        {home}
        {retry("Give again")}
      </Card>
    );
  }
  if (data && ["ongoing", "pending", "processing", "queued"].includes(data.status)) {
    return (
      <Card tone="wait" icon="waiting" title="Payment pending" text="Approve the prompt on your phone, then check again. Please don’t pay a second time." rows={rows.filter(([k]) => k !== "Date")}>
        <a href={`/give/thanks?reference=${encodeURIComponent(data.reference)}`} className="btn-gold">Check again</a>
        {call}
      </Card>
    );
  }
  if (data && ["failed", "abandoned", "reversed"].includes(data.status)) {
    return (
      <Card tone="bad" icon="close" title="Payment not completed" text="Your gift did not go through. If money left your account, please call us before trying again." rows={rows.filter(([k]) => k !== "Date" && k !== "Paid with")}>
        {retry("Try again")}
        {call}
      </Card>
    );
  }
  return (
    <Card tone="wait" icon="waiting" title="We couldn’t confirm this payment" text="If money left your account, please don’t pay again. Call us and we’ll check."
      rows={typeof reference === "string" ? [["Reference", reference]] : []}>
      {call}
      {home}
    </Card>
  );
}
