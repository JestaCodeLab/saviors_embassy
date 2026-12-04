"use client";

import { useState } from "react";
import type { Album } from "@/lib/types";
import { Gallery } from "./gallery";

// Every photo on one page; the tabs narrow it to one album.
export function GalleryTabs({ albums }: { albums: Album[] }) {
  const [active, setActive] = useState("");
  const chosen = albums.find((a) => a.slug === active);
  // The same picture can sit in two albums; show it once.
  const photos = [...new Map((chosen ? [chosen] : albums).flatMap((a) => a.photos).map((p) => [p.src, p])).values()];

  return (
    <div className="flex flex-col gap-4 md:gap-8">
      <div role="group" aria-label="Filter photos" className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] max-md:-mx-4 max-md:px-4 md:flex-wrap">
        {[{ slug: "", title: "All" }, ...albums].map((a) => (
          <button key={a.slug} type="button" aria-pressed={(chosen?.slug ?? "") === a.slug} onClick={() => setActive(a.slug)}
            className="h-11 shrink-0 rounded-full bg-panel px-5 text-sm font-semibold whitespace-nowrap text-sand aria-pressed:bg-gold aria-pressed:font-bold aria-pressed:text-ink">
            {a.title}
          </button>
        ))}
      </div>
      {/* A new viewer per tab, so it never points past the end of a shorter list. */}
      <Gallery key={chosen?.slug ?? "all"} photos={photos} />
    </div>
  );
}
