import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ShareButton } from "@/components/actions";
import { Gallery } from "@/components/gallery";
import { Icon } from "@/components/icons";
import { getAlbums } from "@/lib/albums";
import { shortDate } from "@/lib/format";
import { pageMeta } from "@/lib/seo";

const find = async (slug: string) => (await getAlbums()).find((a) => a.slug === slug);

export async function generateStaticParams() {
  const albums = await getAlbums();
  // Cache Components needs at least one entry, even before any album exists.
  return albums.length ? albums.map((a) => ({ slug: a.slug })) : [{ slug: "none" }];
}

export async function generateMetadata({ params }: PageProps<"/gallery/[slug]">): Promise<Metadata> {
  const a = await find((await params).slug);
  return a ? pageMeta({ title: `${a.title} photos`, path: `/gallery/${a.slug}`, description: `Photos from ${a.title}.`, image: a.cover || a.photos[0].src }) : {};
}

export default function AlbumPage({ params }: PageProps<"/gallery/[slug]">) {
  return (
    <Suspense fallback={<p className="wrap py-20 text-muted">Loading photos…</p>}>
      {params.then(({ slug }) => <AlbumView slug={slug} />)}
    </Suspense>
  );
}

async function AlbumView({ slug }: { slug: string }) {
  const a = await find(slug);
  if (!a) notFound();
  return (
    <section className="wrap flex flex-col gap-5 pt-6 max-md:px-4 md:gap-8 md:py-16">
      <Link href="/gallery" className="flex items-center gap-2 self-start rounded-full border border-cream/25 px-[18px] py-3 text-sm font-semibold">
        <Icon name="left" size={16} />All photos
      </Link>
      <div className="flex flex-wrap items-end justify-between gap-4 max-md:px-1">
        <div className="flex flex-col gap-2">
          <h1 className="h-section">{a.title}</h1>
          <p className="text-muted">{shortDate(a.date).replace(",", "")} · {a.photos.length} {a.photos.length === 1 ? "photo" : "photos"}</p>
        </div>
        <ShareButton title={`${a.title} photos`} label="Share album" className="btn-ghost px-6 py-3 text-sm" />
      </div>
      <Gallery photos={a.photos} />
    </section>
  );
}
