"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { createContext, useContext, useState } from "react";
import { Icon } from "./icons";

export type Track = { id: string; title: string; sub: string; image: string; embed: string | null };
type Player = { current: Track | null; play: (list: Track[], index: number) => void };

const PlayerContext = createContext<Player>({ current: null, play: () => {} });
export const usePlayer = () => useContext(PlayerContext);

// Lives in the layout, so a sermon keeps playing while visitors browse.
// Opened from a sermon it is a bottom drawer; on another page it floats in a corner.
export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [queue, setQueue] = useState<{ list: Track[]; i: number; mini: boolean; path: string } | null>(null);
  const current = queue ? queue.list[queue.i] : null;
  const mini = !!queue && (queue.mini || queue.path !== path);
  const step = (d: number) => setQueue((q) => q && { ...q, i: q.i + d });
  const long = /\/embed\/[^/]+\/(album|playlist)\//.test(current?.embed ?? "");
  const control = "grid size-10 shrink-0 place-items-center rounded-full disabled:opacity-30 md:size-11";

  return (
    <PlayerContext.Provider value={{ current, play: (list, i) => setQueue({ list, i, mini: false, path }) }}>
      {children}
      {queue && current && (
        <>
          {!mini && <div className="h-[340px]" />}
          {/* The same elements in both shapes: moving the frame would restart the audio. */}
          <aside aria-label="Audio player"
            className={`player fixed z-30 overflow-hidden bg-paper text-ink shadow-[0_12px_40px_rgba(0,0,0,0.5)] ${mini
              ? "right-3 bottom-20 w-[255px] rounded-2xl md:right-5 md:bottom-5"
              : "inset-x-2.5 bottom-20 rounded-[20px] md:inset-x-0 md:bottom-0 md:rounded-none"}`}>
            <div className={`flex items-center py-2 ${mini ? "gap-1 px-2" : "wrap gap-3 max-md:px-2.5 md:gap-6"}`}>
              <Image src={current.image} alt="" width={56} height={56} className={`rounded-[10px] object-cover ${mini ? "hidden" : "size-11 md:size-14"}`} />
              <span className="flex min-w-0 flex-1 flex-col px-1">
                <span className={`truncate font-bold ${mini ? "text-xs" : "text-sm md:text-base"}`}>{current.title}</span>
                <span className={`truncate text-stone ${mini ? "text-[11px]" : "text-xs md:text-[13px]"}`}>{current.sub}</span>
              </span>
              {!mini && (
                <>
                  <button type="button" aria-label="Previous message" disabled={queue.i === 0} onClick={() => step(-1)} className={`${control} max-[380px]:hidden`}><Icon name="prev" /></button>
                  <button type="button" aria-label="Next message" disabled={queue.i === queue.list.length - 1} onClick={() => step(1)} className={`${control} max-[380px]:hidden`}><Icon name="next" /></button>
                </>
              )}
              <button type="button" aria-label={mini ? "Expand player" : "Shrink player"} onClick={() => setQueue({ ...queue, mini: !mini, path })} className={control}>
                <Icon name={mini ? "expand" : "shrink"} />
              </button>
              <button type="button" aria-label="Close player" onClick={() => setQueue(null)} className={`${control} text-stone`}><Icon name="close" size={20} /></button>
            </div>
            {/* Audiomack's player needs 252px to show its controls. The floating
                version is the same player scaled to three quarters, not cropped. */}
            <div className={mini ? "h-[189px] overflow-hidden" : "mx-auto max-w-3xl px-2 pb-2"}>
              {current.embed ? (
                // Audiomack requires the visitor to press play inside its player.
                <iframe key={current.embed} src={current.embed} title={current.title} allow="autoplay; encrypted-media"
                  className={`block border-0 ${mini ? "h-[252px] w-[340px] origin-top-left scale-75" : `w-full ${long ? "h-[max(252px,min(400px,50vh))]" : "h-[252px]"}`}`} />
              ) : (
                <p className="px-3 py-4 text-center text-sm text-stone">No Audiomack link has been added for this message yet.</p>
              )}
            </div>
          </aside>
        </>
      )}
    </PlayerContext.Provider>
  );
}
