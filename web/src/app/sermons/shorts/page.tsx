import type { Metadata } from "next";
import { SermonTabs } from "@/components/sermon-tabs";
import { Shorts } from "@/components/shorts";
import { church } from "@/lib/church";
import { getContent } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: "Shorts", path: "/sermons/shorts", description: `Short videos from ${church.name}.` });

export default async function ShortsPage() {
  const { shorts } = await getContent();
  return (
    <>
      <SermonTabs active="/sermons/shorts" className="px-4 pt-5 md:hidden" />
      <section className="wrap flex flex-wrap items-end justify-between gap-6 pt-6 pb-2 md:pt-20 md:pb-10">
        <div className="flex flex-col gap-3">
          <h1 className="h-page max-md:text-[22px]">Shorts</h1>
          <p className="max-w-[620px] text-sm leading-relaxed text-sand md:text-lg">Short videos from {church.name}. Tap one to watch.</p>
        </div>
        <SermonTabs active="/sermons/shorts" className="max-md:hidden" />
      </section>
      <section className="wrap pt-3 max-md:px-4 md:pt-0 md:pb-24">
        {shorts.length ? <Shorts shorts={shorts} grid /> : <p className="rounded-3xl border border-dashed border-cream/25 p-10 text-center text-muted">Shorts will appear here soon.</p>}
      </section>
    </>
  );
}
