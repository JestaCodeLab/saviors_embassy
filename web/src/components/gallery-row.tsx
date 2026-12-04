import Image from "next/image";
import Link from "next/link";
import { getAlbums } from "@/lib/albums";
import { Icon } from "./icons";

// The newest photos, each opening its album. Hidden until there are photos.
export async function GalleryRow({ title = "Moments in God’s house" }: { title?: string }) {
  const albums = await getAlbums();
  // Take from each album in turn, so one large album doesn't fill the whole row.
  const longest = Math.max(0, ...albums.map((a) => a.photos.length));
  const photos = Array.from({ length: longest }, (_, i) => albums.filter((a) => a.photos[i]).map((a) => ({ album: a, photo: a.photos[i] })))
    .flat()
    .slice(0, 8);
  if (!photos.length) return null;

  return (
    <section className="pt-9 md:py-24">
      <div className="wrap flex flex-col gap-3.5 max-md:px-0 md:gap-10">
        <div className="flex items-end justify-between gap-4 max-md:items-baseline max-md:px-5">
          <div className="flex flex-col gap-3">
            <p className="eyebrow max-md:hidden">Gallery</p>
            <h2 className="h-section max-md:text-lg"><span className="max-md:hidden">{title}</span><span className="md:hidden">Gallery</span></h2>
          </div>
          <Link href="/gallery" className="inline-flex items-center gap-2 text-[13px] font-bold text-gold md:text-base">
            <span className="md:hidden">See all</span><span className="max-md:hidden">View gallery</span><Icon name="arrow" size={16} className="max-md:hidden" />
          </Link>
        </div>
        <ul className="rail snap-x md:grid md:grid-cols-4 md:gap-4 md:overflow-visible md:p-0">
          {photos.map(({ album, photo }, i) => (
            <li key={`${album.slug}-${i}`} className="w-[200px] shrink-0 snap-start scroll-ml-5 md:w-auto">
              <Link href={`/gallery/${album.slug}`} className="group relative block aspect-square overflow-hidden rounded-2xl bg-panel">
                <Image src={photo.thumb || photo.src} alt={photo.alt} fill sizes="(max-width: 768px) 200px, 25vw" className="object-cover" />
                <span className="absolute inset-x-0 bottom-0 bg-[linear-gradient(transparent,rgba(11,13,20,0.85))] px-3 pt-8 pb-3 text-sm font-semibold">{album.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
