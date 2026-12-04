"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { church } from "@/lib/church";
import { instagramEmbed, youtubeId } from "@/lib/format";
import type { Short } from "@/lib/types";
import { Icon } from "./icons";

const cover = (s: Short) => s.poster || (youtubeId(s.youtube) ? `https://i.ytimg.com/vi/${youtubeId(s.youtube)}/hqdefault.jpg` : "/images/worship.jpg");
const round = "grid size-12 shrink-0 place-items-center rounded-full bg-cream/15";
const clock = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

// grid: every video (Shorts tab). Otherwise the swipeable row on the home page.
export function Shorts({ shorts, grid = false }: { shorts: Short[]; grid?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<number | null>(null);

  function show(i: number) {
    setOpen(i);
    dialog.current?.showModal();
  }

  const cards = (
    <>
            {shorts.map((s, i) => (
              <li key={s.id} className={grid ? "" : "w-[calc((100%+10px)/1.5)] shrink-0 snap-start scroll-ml-5 md:w-[calc((100%-48px)/3.4)] lg:w-[calc((100%-64px)/4.4)]"}>
                <button type="button" aria-label={`Play short: ${s.title}`} onClick={() => show(i)}
                  className="relative block aspect-9/16 w-full overflow-hidden rounded-[18px] bg-panel text-left md:rounded-[22px]">
                  {!s.poster && s.video
                    // No cover uploaded: show a frame from the video itself.
                    ? <video aria-hidden tabIndex={-1} src={`${s.video}#t=0.5`} preload="metadata" muted playsInline className="pointer-events-none absolute inset-0 size-full object-cover" />
                    : !s.poster && instagramEmbed(s.instagram)
                    ? <span aria-hidden className="absolute inset-0 bg-[linear-gradient(160deg,#c8361a,#7d1f0f_45%,#131726)]" />
                    : <Image src={cover(s)} alt="" fill sizes="(max-width: 768px) 66vw, 23vw" className="object-cover" />}
                  <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgba(11,13,20,0.92))]" />
                  <span className="absolute top-3 left-3 rounded-full bg-ink/70 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.08em] max-md:hidden">{s.tag}</span>
                  <span aria-hidden className="round-play absolute top-2.5 right-2.5 size-8 md:top-1/2 md:right-auto md:left-1/2 md:size-[60px] md:-translate-x-1/2 md:-translate-y-1/2">
                    <Icon name="play" className="size-3.5 md:size-6" />
                  </span>
                  <span className="absolute inset-x-3 bottom-3 flex flex-col gap-1 md:inset-x-4 md:bottom-4 md:gap-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-gold md:hidden">{s.tag}</span>
                    <span className="text-[13px] font-bold leading-tight md:font-display md:text-[15px]">{s.title}</span>
                    <span className="text-xs text-muted max-md:hidden">1–2 min</span>
                  </span>
                </button>
              </li>
            ))}
    </>
  );

  return (
    <>
      {grid ? (
        <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-3 md:gap-4 lg:grid-cols-4 xl:grid-cols-5">{cards}</ul>
      ) : (
      <section className="pt-9 md:border-y md:border-white/5 md:bg-night md:py-[88px]">
        <div className="wrap flex flex-col gap-3.5 max-md:px-0 md:gap-8">
          <div className="flex items-baseline justify-between max-md:px-5">
            <div className="flex flex-col gap-3">
              <p className="eyebrow max-md:hidden">Shorts</p>
              <h2 className="h-section max-md:text-lg"><span className="max-md:hidden">Watch in a minute</span><span className="md:hidden">Shorts</span></h2>
              <p className="hidden max-w-[520px] leading-relaxed text-muted md:block">Short skits from {church.name} — one to two minutes each. Scroll to see more.</p>
            </div>
            <span className="text-xs text-muted md:hidden">1–2 min skits</span>
          </div>
          <ul className="rail snap-x gap-2.5 md:gap-4 md:px-0 md:pb-2">{cards}</ul>
        </div>
      </section>
      )}

      <dialog ref={dialog} aria-label="Shorts player" onClose={() => setOpen(null)}
        onKeyDown={(e) => {
          if (open === null) return;
          if (e.key === "ArrowRight") setOpen((open + 1) % shorts.length);
          if (e.key === "ArrowLeft") setOpen((open - 1 + shorts.length) % shorts.length);
        }}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-[#05060a]/95 text-cream">
        {open !== null && <Player shorts={shorts} index={open} go={(i) => setOpen((i + shorts.length) % shorts.length)} close={() => dialog.current?.close()} />}
      </dialog>
    </>
  );
}

// Mounted only while open, so no video is downloaded until someone asks for it.
function Player({ shorts, index, go, close }: { shorts: Short[]; index: number; go: (i: number) => void; close: () => void }) {
  const s = shorts[index];
  const yt = youtubeId(s.youtube);
  const ig = !s.video && !yt ? instagramEmbed(s.instagram) : null;
  const embedded = !!(yt || ig); // these bring their own controls and captions
  const video = useRef<HTMLVideoElement>(null);
  const startY = useRef(0);
  const [time, setTime] = useState({ id: s.id, now: 0, length: 0 });
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [ready, setReady] = useState(""); // id of the short that has loaded
  const loading = !!(s.video || yt || ig) && ready !== s.id;
  const t = time.id === s.id ? time : { now: 0, length: 0 };

  function toggle() {
    const v = video.current;
    if (!v) return;
    if (v.paused) v.play(); else v.pause();
  }

  async function share() {
    const url = s.youtube || s.instagram || s.video || location.href;
    if (navigator.share) return navigator.share({ title: s.title, url }).catch(() => {});
    await navigator.clipboard?.writeText(url);
    setCopied(true);
  }

  return (
    <div className="flex h-full items-center justify-center gap-5 md:p-6" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <button type="button" aria-label="Close player" onClick={close} className={`${round} absolute top-8 right-4 z-10 md:top-4`}><Icon name="close" size={22} /></button>
      <button type="button" aria-label="Previous short" onClick={() => go(index - 1)} className={`${round} max-md:hidden`}><Icon name="left" size={22} /></button>

      <div className="relative aspect-9/16 max-h-full w-full overflow-hidden bg-panel md:w-auto md:h-[min(100%,676px)] md:rounded-3xl"
        onTouchStart={(e) => { startY.current = e.touches[0].clientY; }}
        onTouchEnd={(e) => {
          const moved = e.changedTouches[0].clientY - startY.current;
          if (Math.abs(moved) > 60) go(index + (moved < 0 ? 1 : -1));
        }}>
        {s.video ? (
          <video key={s.id} ref={video} src={s.video} poster={cover(s)} autoPlay playsInline muted={muted}
            className="absolute inset-0 size-full object-cover"
            // If the browser refuses sound without a tap, play muted instead.
            onWaiting={() => setReady("")} onPlaying={() => setReady(s.id)} onError={() => setReady(s.id)}
            onCanPlay={(e) => { setReady(s.id); const v = e.currentTarget; if (v.paused && !v.currentTime) v.play().catch(() => { setMuted(true); setPaused(true); }); }}
            onPlay={() => setPaused(false)} onPause={() => setPaused(true)}
            onTimeUpdate={(e) => setTime({ id: s.id, now: e.currentTarget.currentTime, length: e.currentTarget.duration })}
            onEnded={() => go(index + 1)} />
        ) : yt ? (
          <iframe key={s.id} src={`https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&playsinline=1&rel=0`} title={s.title} onLoad={() => setReady(s.id)}
            className="absolute inset-0 size-full" allow="autoplay; encrypted-media; fullscreen" />
        ) : ig ? (
          <iframe key={s.id} src={ig} title={s.title} onLoad={() => setReady(s.id)} className="absolute inset-x-0 top-8 bottom-0 h-[calc(100%-2rem)] w-full bg-white" allow="autoplay; encrypted-media; fullscreen" />
        ) : (
          <>
            <Image src={cover(s)} alt="" fill sizes="380px" className="object-cover" />
            <p className="absolute inset-x-6 top-1/2 rounded-xl bg-ink/70 p-3 text-center text-sm">No video has been added yet.</p>
          </>
        )}

        {!embedded && <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(11,13,20,0.5),transparent_25%,transparent_55%,rgba(11,13,20,0.9))]" />}

        {loading && (
          <div role="status" aria-label="Loading video" className="pointer-events-none absolute inset-0 grid place-items-center">
            <span className="grid size-24 place-items-center rounded-full bg-ink/55">
              <Image src="/images/logo.png" alt="" width={64} height={64} className="size-16 opacity-80 motion-safe:animate-pulse" />
            </span>
          </div>
        )}

        <div aria-hidden className="pointer-events-none absolute inset-x-3.5 top-3.5 flex gap-1">
          {shorts.map((x, i) => (
            <span key={x.id} className="h-[3px] flex-1 overflow-hidden rounded-full bg-cream/30">
              <span className="block h-full bg-cream" style={{ width: i < index ? "100%" : i === index && t.length ? `${(t.now / t.length) * 100}%` : "0" }} />
            </span>
          ))}
        </div>

        {s.video && (
          <button type="button" aria-label={paused ? "Play" : "Pause"} onClick={toggle} className="absolute inset-0 grid place-items-center">
            {paused && <span className="grid size-[72px] place-items-center rounded-full bg-ink/55"><Icon name="play" size={30} /></span>}
          </button>
        )}

        {!embedded && (
          <div className="pointer-events-none absolute right-[72px] bottom-[18px] left-4 flex flex-col gap-2">
            <span className="self-start rounded-full bg-gold px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-ink">{s.tag}</span>
            <span className="font-display text-lg font-bold leading-tight drop-shadow">{s.title}</span>
            <span className="text-[13px] text-sand">{church.name}{s.video && ` · ${clock(t.now)}`}</span>
          </div>
        )}
        {/* Phones: unseen tap areas at the far edges. They stop short of the close button and the video's own controls. */}
        {shorts.length > 1 && ([["Previous short", -1, "left-0"], ["Next short", 1, "right-0"]] as const).map(([label, step, side]) => (
          <button key={label} type="button" aria-label={label} onClick={() => go(index + step)} className={`absolute top-24 bottom-28 w-1/5 md:hidden ${side}`} />
        ))}
        <div className={`absolute right-3 flex flex-col gap-2.5 ${embedded ? "top-24" : "bottom-[18px]"}`}>
          {s.video && <button type="button" aria-label={muted ? "Turn sound on" : "Turn sound off"} onClick={() => setMuted(!muted)} className={round}><Icon name={muted ? "muted" : "sound"} size={20} /></button>}
          <button type="button" aria-label="Share short" onClick={share} className={round}><Icon name={copied ? "check" : "share"} size={20} /></button>
        </div>
      </div>

      <button type="button" aria-label="Next short" onClick={() => go(index + 1)} className={`${round} max-md:hidden`}><Icon name="right" size={22} /></button>
    </div>
  );
}
