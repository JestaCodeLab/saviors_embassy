import type { Metadata } from "next";
import { GalleryTabs } from "@/components/gallery-tabs";
import { church } from "@/lib/church";
import { getAlbums } from "@/lib/albums";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: "Gallery", path: "/gallery", description: `Photos from services, programmes and gatherings at ${church.name}.` });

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
          <GalleryTabs albums={albums} />
        ) : (
          <p className="rounded-3xl border border-dashed border-cream/25 p-10 text-center text-muted">Photos will appear here soon.</p>
        )}
      </section>
    </>
  );
}
