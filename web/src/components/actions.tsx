"use client";

import { useState, useSyncExternalStore } from "react";
import { Icon } from "./icons";

export function ShareButton({ title, label, className }: { title: string; label?: string; className: string }) {
  const [copied, setCopied] = useState(false);
  async function share() {
    const url = location.href;
    if (navigator.share) return navigator.share({ title, url }).catch(() => {});
    await navigator.clipboard?.writeText(url);
    setCopied(true);
  }
  return (
    <button type="button" onClick={share} aria-label={label ? undefined : `Share ${title}`} className={className}>
      <Icon name={copied ? "check" : "share"} />
      {label && (copied ? "Link copied" : label)}
    </button>
  );
}

const tick = (fn: () => void) => {
  const t = setInterval(fn, 1000);
  return () => clearInterval(t);
};

export function Countdown({ to, seconds = false }: { to: string; seconds?: boolean }) {
  // null on the server, so the cached page never shows a stale time.
  const now = useSyncExternalStore(tick, () => Math.floor(Date.now() / (seconds ? 1000 : 60000)), () => null);
  const left = now === null ? null : Math.max(0, Math.floor(Date.parse(to) / 1000) - now * (seconds ? 1 : 60));
  const part = (size: number, wrap?: number) => (left === null ? "––" : String(wrap ? Math.floor(left / size) % wrap : Math.floor(left / size)).padStart(2, "0"));
  const cells = [["Days", part(86400)], ["Hours", part(3600, 24)], ["Mins", part(60, 60)], ...(seconds ? [["Secs", part(1, 60)]] : [])];
  return (
    <div role="timer" aria-label="Time until the event starts" className={`grid ${seconds ? "max-w-[480px] grid-cols-4 gap-2.5" : "max-w-[460px] grid-cols-3 gap-3"}`}>
      {cells.map(([label, v]) => (
        <div key={label} className={`flex flex-col gap-1 text-center ${seconds ? "rounded-2xl border border-white/10 bg-ink/70 px-2 py-3.5" : "rounded-[18px] bg-panel p-[18px]"}`}>
          <span className={`font-display font-bold tabular-nums ${seconds ? "text-[30px]" : "text-4xl"} ${label === "Secs" ? "text-gold" : ""}`}>{v}</span>
          <span className={`label-caps text-muted ${seconds ? "text-[11px]" : ""}`}>{label}</span>
        </div>
      ))}
    </div>
  );
}
