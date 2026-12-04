"use client";

import Image from "next/image";
import { createContext, useContext, useState } from "react";
import { Icon } from "./icons";

export type Track = { id: string; title: string; sub: string; image: string; embed: string | null };
type Player = { current: Track | null; play: (list: Track[], index: number) => void };

const PlayerContext = createContext<Player>({ current: null, play: () => {} });
export const usePlayer = () => useContext(PlayerContext);

// Lives in the layout, so a sermon keeps playing while visitors browse.
export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const [queue, setQueue] = useState<{ list: Track[]; i: number } | null>(null);
  const current = queue ? queue.list[queue.i] : null;
  const step = (d: number) => setQueue((q) => q && { ...q, i: q.i + d });
  const control = "grid size-11 shrink-0 place-items-center rounded-full disabled:opacity-30";

  return (
    <PlayerContext.Provider value={{ current, play: (list, i) => setQueue({ list, i }) }}>
      {children}
      {queue && current && (
        <>
          <div className="h-72" />
          <aside aria-label="Audio player" className="player fixed inset-x-2.5 bottom-20 z-30 overflow-hidden rounded-[20px] bg-paper text-ink shadow-[0_-12px_40px_rgba(0,0,0,0.4)] md:inset-x-0 md:bottom-0 md:rounded-none">
            <div className="wrap flex items-center gap-3 py-2.5 max-md:px-2.5 md:gap-6">
              <Image src={current.image} alt="" width={56} height={56} className="size-11 rounded-[10px] object-cover md:size-14" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-bold md:text-base">{current.title}</span>
                <span className="truncate text-xs text-stone md:text-[13px]">{current.sub}</span>
              </span>
              <button type="button" aria-label="Previous message" disabled={queue.i === 0} onClick={() => step(-1)} className={control}><Icon name="prev" /></button>
              <button type="button" aria-label="Next message" disabled={queue.i === queue.list.length - 1} onClick={() => step(1)} className={control}><Icon name="next" /></button>
              <button type="button" aria-label="Close player" onClick={() => setQueue(null)} className={`${control} text-stone`}><Icon name="close" size={20} /></button>
            </div>
            <div className="mx-auto max-w-3xl px-2 pb-2">
              {current.embed ? (
                // Audiomack requires the visitor to press play inside its player.
                <iframe key={current.embed} src={current.embed} title={current.title} className="h-48 w-full" allow="autoplay; encrypted-media" />
              ) : (
                <p className="py-4 text-center text-sm text-stone">No Audiomack link has been added for this message yet.</p>
              )}
            </div>
          </aside>
        </>
      )}
    </PlayerContext.Provider>
  );
}
