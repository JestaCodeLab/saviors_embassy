import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ShareButton } from "@/components/actions";
import { Icon } from "@/components/icons";
import { PlayButton, SeriesParts } from "@/components/sermons";
import { getContent } from "@/lib/content";
import { toItems } from "@/lib/tracks";
import { church } from "@/lib/church";
import { pageMeta, summary } from "@/lib/seo";

export async function generateStaticParams() {
  const { series } = await getContent();
  return series.length ? series.map((s) => ({ slug: s.slug })) : [{ slug: "none" }];
}

export async function generateMetadata({ params }: PageProps<"/sermons/series/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const s = (await getContent()).series.find((x) => x.slug === slug);
  return s ? pageMeta({ title: s.title, path: `/sermons/series/${s.slug}`, description: summary(s.description, `${s.title}, a sermon series from ${church.name}.`), image: s.image || undefined }) : {};
}

export default function SeriesPage({ params }: PageProps<"/sermons/series/[slug]">) {
  return (
    <Suspense fallback={<p className="wrap py-20 text-muted">Loading series…</p>}>
      {params.then(({ slug }) => <SeriesView slug={slug} />)}
    </Suspense>
  );
}

const circle = "grid size-11 place-items-center rounded-full bg-ink/70";

async function SeriesView({ slug }: { slug: string }) {
  const { series, sermons } = await getContent();
  const s = series.find((x) => x.slug === slug);
  if (!s) notFound();
  const parts = toItems(sermons.filter((m) => m.series === slug), series).sort((a, b) => a.part - b.part);
  const image = s.image || "/images/worship.jpg";

  return (
    <section className="wrap flex flex-col gap-7 max-md:px-0 md:gap-8 md:py-16">
      <Link href="/sermons" className="hidden items-center gap-2 self-start rounded-full border border-cream/25 px-[18px] py-3 text-sm font-semibold md:flex">
        <Icon name="left" size={16} />All sermons
      </Link>
      <div className="flex flex-col md:flex-row md:flex-wrap md:overflow-hidden md:rounded-3xl md:bg-panel">
        <div className="relative h-[420px] overflow-hidden md:h-auto md:min-h-[400px] md:flex-[0_1_340px]">
          <Image src={image} alt={`${s.title} artwork`} fill preload sizes="(max-width: 768px) 100vw, 340px" className="object-cover object-[center_35%]" />
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,13,20,0.4),transparent_30%,rgba(11,13,20,0.6)_70%,#0b0d14)] md:hidden" />
          <div className="absolute inset-x-3 top-3 flex justify-between md:hidden">
            <Link href="/sermons" aria-label="Back to sermons" className={circle}><Icon name="left" size={20} /></Link>
            <ShareButton title={s.title} className={circle} />
          </div>
        </div>
        <div className="relative flex min-w-0 flex-col justify-center gap-3 px-5 max-md:-mt-12 md:flex-[1_1_460px] md:gap-4 md:p-10">
          <p className="eyebrow max-md:text-[11px]">Sermon series{parts.length > 0 && ` · ${parts.length} parts`}</p>
          <h1 className="display text-[24px] font-extrabold md:text-[clamp(24px,2.4vw,34px)]">{s.title}</h1>
          <p className="max-w-[560px] text-[15px] leading-relaxed text-sand md:text-[17px]">{s.description}</p>
          {parts.length > 0 && (
            <div className="flex flex-wrap gap-2.5 pt-1.5 md:gap-3">
              <PlayButton items={parts} label="Play from Part 1" className="btn-gold max-md:flex-1" />
              <ShareButton title={s.title} label="Share series" className="btn-ghost px-6 max-md:hidden" />
            </div>
          )}
        </div>
      </div>
      <div className="max-md:px-4"><SeriesParts items={parts} /></div>
    </section>
  );
}
