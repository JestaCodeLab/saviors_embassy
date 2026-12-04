"use client";

import { Children, useRef, useState } from "react";
import { Icon } from "./icons";

// A swipeable row of full-width slides, with arrows on wider screens.
export function EventScroller({ children }: { children: React.ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const count = Children.count(children);
  const go = (n: number) => track.current?.scrollTo({ left: n * (track.current.clientWidth + 24), behavior: "smooth" });
  const arrow = "grid size-11 place-items-center rounded-full border border-cream/30 disabled:opacity-30";

  return (
    <div className="flex flex-col gap-5">
      <div ref={track} onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / (e.currentTarget.clientWidth + 24)))}
        className="flex snap-x snap-mandatory items-stretch gap-6 overflow-x-auto [scrollbar-width:none]">
        {Children.map(children, (child) => <div className="w-full shrink-0 snap-start *:h-full">{child}</div>)}
      </div>
      {count > 1 && (
        <div className="flex items-center justify-center gap-4">
          <button type="button" aria-label="Previous event" disabled={index === 0} onClick={() => go(index - 1)} className={arrow}><Icon name="left" /></button>
          <span className="text-sm text-muted">{index + 1} / {count}</span>
          <button type="button" aria-label="Next event" disabled={index >= count - 1} onClick={() => go(index + 1)} className={arrow}><Icon name="right" /></button>
        </div>
      )}
    </div>
  );
}
