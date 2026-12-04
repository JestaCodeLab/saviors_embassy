import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { church } from "@/lib/church";
import { getAlbums } from "@/lib/albums";
import { shortDate } from "@/lib/format";

export const metadata: Metadata = { title: "Gallery", description: `Photos from ${church.name}.` };

export default async function GalleryPage() {
  const albums = await getAlbums();
  return (
    <>
      <section className="wrap flex flex-col gap-4 pt-6 pb-6 md:pt-20 md:pb-12">
        <p className="eyebrow max-md:hidden">Gallery</p>
        <h1 className="h-page max-md:text-[22px]"><span className="max-md:hidden">Moments in God’s house</span><span className="md:hidden">Gallery</span></h1>
        <p className="hidden max-w-[620px] text-lg leading-relaxed text-sand md:block">Photos from our services, programmes and gatherings at the {church.tagline}.</p>
      </section>
      <section className="wrap max-md:px-4 md:pb-24">
        {albums.length ? (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 md:gap-6">
            {albums.map((a) => (
              <li key={a.slug}>
                <Link href={`/gallery/${a.slug}`} className="relative flex aspect-4/3 items-end overflow-hidden rounded-[22px] bg-panel">
                  <Image src={a.cover || a.photos[0].thumb || a.photos[0].src} alt="" fill sizes="(max-width: 640px) 100vw, 33vw" className="object-cover" />
                  <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,transparent_35%,rgba(11,13,20,0.92))]" />
                  <span className="relative flex flex-col gap-1 p-5">
                    <span className="display text-lg md:text-xl">{a.title}</span>
                    <span className="text-sm text-sand">{shortDate(a.date).replace(",", "")} · {a.photos.length} {a.photos.length === 1 ? "photo" : "photos"}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-3xl border border-dashed border-cream/25 p-10 text-center text-muted">Photos will appear here soon.</p>
        )}
      </section>
    </>
  );
}
