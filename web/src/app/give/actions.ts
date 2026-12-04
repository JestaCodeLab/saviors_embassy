"use server";

import { redirect } from "next/navigation";

import { givingTypes } from "@/lib/church";

const MIN = Number(process.env.GIVING_MIN_AMOUNT) || 1;
const MAX = Number(process.env.GIVING_MAX_AMOUNT) || 100000;

export async function give(_prev: string, form: FormData): Promise<string> {
  const kind = String(form.get("kind"));
  const email = String(form.get("email")).trim();
  const amount = Number(form.get("amount"));
  // Phone visitors choose a method up front; otherwise Paystack offers both.
  const picked = String(form.get("channel"));
  const channels = ["mobile_money", "card"].includes(picked) ? [picked] : ["mobile_money", "card"];

  if (!givingTypes.includes(kind)) return "Choose a giving type.";
  if (!/^\S+@\S+\.\S+$/.test(email)) return "Enter a valid email address.";
  if (!Number.isFinite(amount) || amount < MIN || amount > MAX) return `Enter an amount between GH₵${MIN.toLocaleString("en")} and GH₵${MAX.toLocaleString("en")}.`;

  const key = process.env.PAYSTACK_SECRET_KEY;
  // Gifts must settle to the church's subaccount, so never charge without one.
  const subaccount = process.env.PAYSTACK_SUBACCOUNT?.trim();
  if (!key || !subaccount?.startsWith("ACCT_")) return "Online giving is not set up yet.";
  // Who pays Paystack's fee: the main account (Paystack's default) or the subaccount.
  const bearer = process.env.PAYSTACK_FEE_BEARER === "subaccount" ? "subaccount" : "account";

  let url: string;
  try {
    const res = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        amount: Math.round(amount * 100), // pesewas
        currency: "GHS",
        channels,
        subaccount,
        bearer,
        callback_url: `${process.env.SITE_URL || "http://localhost:3000"}/give/thanks`,
        metadata: { custom_fields: [{ display_name: "Giving type", variable_name: "giving_type", value: kind }] },
      }),
    });
    const body = await res.json();
    if (!res.ok || !body.status) throw new Error(body.message);
    url = body.data.authorization_url;
  } catch (err) {
    console.error("Paystack initialize failed", err);
    return "We couldn’t start the payment. Please try again.";
  }
  redirect(url);
}
