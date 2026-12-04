import { audiomackEmbed, dayDate, shortDate } from "./format";
import type { Series, Sermon } from "./types";

export type Item = Sermon & {
  image: string;
  embed: string | null;
  dateLabel: string;
  dayLabel: string;
  seriesTitle: string;
  parts: number;
};

const art = (service: string) =>
  service.includes("Gethsemane") ? "/images/pastor.jpg"
  : service.includes("Master") ? "/images/master-class-photo.jpg"
  : service.includes("Voices") ? "/images/ministering.jpg"
  : "/images/worship.jpg";

export function toItems(sermons: Sermon[], series: Series[]): Item[] {
  return [...sermons]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((s) => ({
      ...s,
      // Own picture, else the series artwork, else a photo for that service.
      image: s.image || series.find((x) => x.slug === s.series)?.image || art(s.service),
      embed: audiomackEmbed(s.audiomackUrl),
      dateLabel: shortDate(s.date).replace(",", ""),
      dayLabel: dayDate(s.date).replace(",", ""),
      seriesTitle: series.find((x) => x.slug === s.series)?.title ?? "",
      parts: s.series ? sermons.filter((x) => x.series === s.series).length : 0,
    }));
}
