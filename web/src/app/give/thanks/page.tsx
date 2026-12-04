import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

export const metadata: Metadata = { title: "Giving status", robots: { index: false } };

export default function Thanks({ searchParams }: PageProps<"/give/thanks">) {
  return (
    <div className="section max-w-xl space-y-5 text-center">
      <Suspense fallback={<p>Confirming your payment…</p>}>
        <Status searchParams={searchParams} />
      </Suspense>
      <Link href="/give" className="btn-line">Back to giving</Link>
    </div>
  );
}

// Always ask Paystack; never trust the return address on its own.
async function Status({ searchParams }: Pick<PageProps<"/give/thanks">, "searchParams">) {
  const { reference } = await searchParams;
  await connection();
  const key = process.env.PAYSTACK_SECRET_KEY;
  let paid: number | null = null;
  if (key && typeof reference === "string") {
    const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
      headers: { Authorization: `Bearer ${key}` },
    }).catch(() => null);
    const body = res?.ok ? await res.json() : null;
    if (body?.data?.status === "success") paid = body.data.amount / 100;
  }
  return paid !== null ? (
    <><h1 className="h1">Thank you</h1><p>We received your GH₵{paid.toFixed(2)}. God bless you.</p></>
  ) : (
    <><h1 className="h2">Payment not confirmed</h1><p className="text-sand">If money left your account, please don&apos;t pay again. Call us and we&apos;ll check.</p></>
  );
}
