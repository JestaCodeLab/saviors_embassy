"use client";

import { Children, useEffect, useRef, useState } from "react";
import { Icon } from "./icons";

const SECONDS = Number(process.env.NEXT_PUBLIC_SLIDE_SECONDS ?? 7) || 0;

// Slides share one grid cell and cross-fade, so the banner never changes height.
export function HeroSlider({ children }: { children: React.ReactNode }) {
  const slides = Children.toArray(children);
  const count = slides.length;
  const [index, setIndex] = useState(0);
  const startX = useRef<number | null>(null);
  const go = (n: number) => setIndex((n + count) % count);

  // The timer restarts after every change, including manual ones.
  useEffect(() => {
    if (!SECONDS || count < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % count), SECONDS * 1000);
    return () => clearTimeout(t);
  }, [index, count]);

  // Level with the headline gap on phones so they don't cover text; centred on wider screens.
  const arrow = "absolute top-[18%] grid size-11 -translate-y-1/2 place-items-center rounded-full border border-cream/30 bg-ink/50 md:top-1/2";

  return (
    <div role="region" aria-roledescription="carousel" aria-label="Highlights" className="relative"
      onTouchStart={(e) => { startX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        const moved = e.changedTouches[0].clientX - (startX.current ?? e.changedTouches[0].clientX);
        if (Math.abs(moved) > 50) go(index + (moved < 0 ? 1 : -1));
      }}>
      <div className="grid overflow-hidden">
        {slides.map((slide, i) => (
          <div key={i} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${count}`} inert={i !== index % count}
            className={`relative col-start-1 row-start-1 flex min-h-[540px] min-w-0 items-end overflow-hidden transition-opacity duration-700 md:min-h-[680px] ${i === index % count ? "opacity-100" : "opacity-0"}`}>
            {slide}
          </div>
        ))}
      </div>
      {count > 1 && (
        <>
          <button type="button" aria-label="Previous slide" onClick={() => go(index - 1)} className={`${arrow} left-2 md:left-4`}><Icon name="left" /></button>
          <button type="button" aria-label="Next slide" onClick={() => go(index + 1)} className={`${arrow} right-2 md:right-4`}><Icon name="right" /></button>
        </>
      )}
    </div>
  );
}
