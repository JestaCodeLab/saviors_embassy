"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { Photo } from "@/lib/types";
import { Icon } from "./icons";

export function Gallery({ photos }: { photos: Photo[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [i, setI] = useState(0);
  const step = (d: number) => setI((v) => (v + d + photos.length) % photos.length);
  const round = "grid size-12 shrink-0 place-items-center rounded-full bg-cream/15";

  return (
    <>
      <ul className="grid grid-flow-dense auto-rows-[130px] grid-cols-2 gap-1.5 md:auto-rows-[220px] md:grid-cols-[repeat(auto-fill,minmax(260px,1fr))] md:gap-3">
        {photos.map((p, k) => (
          // Every first and third photo in each run of six is double height.
          <li key={p.src} className={k % 6 === 0 || k % 6 === 2 ? "row-span-2" : ""}>
            <button type="button" aria-label={`Open photo ${k + 1}: ${p.alt}`} onClick={() => { setI(k); dialog.current?.showModal(); }}
              className="relative block size-full cursor-zoom-in overflow-hidden rounded-[14px] bg-panel md:rounded-2xl">
              <Image src={p.thumb || p.src} alt="" fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover" />
            </button>
          </li>
        ))}
      </ul>
      <dialog ref={dialog} aria-label="Photo viewer"
        onKeyDown={(e) => { if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1); }}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-[#05060a]/95 text-cream">
        <div className="flex h-full flex-col items-center justify-center gap-4 p-4">
          <button type="button" aria-label="Close photo viewer" onClick={() => dialog.current?.close()} className={`${round} absolute top-4 right-4`}><Icon name="close" size={22} /></button>
          <div className="relative h-[70vh] w-full max-w-5xl">
            <Image src={photos[i].src} alt={photos[i].alt} fill sizes="100vw" className="object-contain" />
          </div>
          <div className="flex items-center gap-6">
            <button type="button" aria-label="Previous photo" onClick={() => step(-1)} className={round}><Icon name="left" size={22} /></button>
            <span className="text-sm text-muted">{i + 1} / {photos.length}</span>
            <button type="button" aria-label="Next photo" onClick={() => step(1)} className={round}><Icon name="right" size={22} /></button>
          </div>
        </div>
      </dialog>
    </>
  );
}
