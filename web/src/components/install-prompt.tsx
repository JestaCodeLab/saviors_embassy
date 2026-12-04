"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { church } from "@/lib/church";
import { Icon } from "./icons";

type InstallEvent = Event & { prompt: () => Promise<{ outcome: "accepted" | "dismissed" }> };

const KEY = "tse-install"; // when to offer again, as a timestamp
const DAY = 86_400_000;
const snooze = (days: number) => { try { localStorage.setItem(KEY, String(Date.now() + days * DAY)); } catch {} };
const snoozed = () => { try { return Number(localStorage.getItem(KEY)) > Date.now(); } catch { return false; } };

// Offers to add the site as an app. Browsers allow no custom screen while a tab is
// closing, so this opens on the nearest signs that someone is about to leave.
export function InstallPrompt() {
  const path = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const install = useRef<InstallEvent | null>(null);
  const [ios, setIos] = useState(false);
  const busy = path.startsWith("/give"); // never interrupt a gift

  useEffect(() => {
    const keep = (e: Event) => { e.preventDefault(); install.current = e as InstallEvent; };
    const done = () => { snooze(3650); dialog.current?.close(); };
    window.addEventListener("beforeinstallprompt", keep);
    window.addEventListener("appinstalled", done);
    return () => {
      window.removeEventListener("beforeinstallprompt", keep);
      window.removeEventListener("appinstalled", done);
    };
  }, []);

  useEffect(() => {
    if (busy) return;
    const installed = matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone;
    if (installed) return;
    // iPhones and iPads have no install button, only the Share menu.
    const apple = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const touch = matchMedia("(pointer: coarse)").matches;
    const arrived = Date.now();

    function offer() {
      // Not in the first few seconds, not over a video or the menu, and not if it can't be done here.
      if (Date.now() - arrived < 5000 || snoozed() || document.querySelector("dialog[open]")) return;
      if (!install.current && !apple) return;
      setIos(!install.current);
      dialog.current?.showModal();
    }
    // Computers: the pointer leaves through the top, towards the tabs and close button.
    const leave = (e: MouseEvent) => { if (!e.relatedTarget && e.clientY <= 0) offer(); };
    // Phones: back after switching away, or after half a minute of looking around.
    const back = () => { if (touch && document.visibilityState === "visible") offer(); };
    const timer = touch ? setTimeout(offer, 30_000) : undefined;
    document.addEventListener("mouseout", leave);
    document.addEventListener("visibilitychange", back);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("mouseout", leave);
      document.removeEventListener("visibilitychange", back);
    };
  }, [busy]);

  async function add() {
    const event = install.current;
    dialog.current?.close();
    if (!event) return;
    install.current = null; // each offer from the browser works once
    const { outcome } = await event.prompt();
    if (outcome === "accepted") snooze(3650);
  }

  return (
    // However it is closed, wait two weeks before offering again.
    <dialog ref={dialog} aria-labelledby="install-title" onClose={() => { if (!snoozed()) snooze(14); }}
      onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
      className="install-drawer mx-auto mt-auto mb-0 w-full max-w-lg rounded-t-[28px] border border-b-0 border-gold/30 bg-panel text-cream backdrop:bg-black/60">
      <div className="flex flex-col gap-4 px-5 pt-3 pb-[max(20px,env(safe-area-inset-bottom))] md:px-7 md:pb-7">
        <span aria-hidden className="mx-auto h-1 w-10 rounded-full bg-cream/25" />
        <div className="flex items-center gap-4">
          <Image src="/images/app-192.png" alt="" width={64} height={64} className="size-16 shrink-0 rounded-2xl ring-1 ring-white/10" />
          <div className="min-w-0 flex-1">
            <h2 id="install-title" className="display text-base leading-tight">Take us with you</h2>
            <p className="mt-1 text-sm leading-snug text-sand">Add {church.name} to your device for one-tap access to sermons, events and giving.</p>
          </div>
        </div>
        {ios ? (
          <ol className="flex flex-col gap-2 rounded-2xl bg-ink p-4 text-sm leading-relaxed text-sand">
            <li className="flex items-center gap-2.5"><Icon name="share" size={17} className="text-gold" /><span>1. Tap the <strong className="text-cream">Share</strong> button in your browser.</span></li>
            <li className="flex items-center gap-2.5"><Icon name="add" size={17} className="text-gold" /><span>2. Choose <strong className="text-cream">Add to Home Screen</strong>.</span></li>
          </ol>
        ) : null}
        <div className="flex gap-2.5">
          <button type="button" onClick={() => dialog.current?.close()} className="btn-ghost h-12 flex-1 px-3 text-sm">{ios ? "Got it" : "Not now"}</button>
          {!ios && <button type="button" onClick={add} className="btn-gold h-12 flex-[2] px-3 text-sm"><Icon name="add" size={18} />Install app</button>}
        </div>
      </div>
    </dialog>
  );
}
