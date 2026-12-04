import { church } from "@/lib/church";

// Loads only when scrolled near, so it does not slow the first view.
export function MapEmbed({ className }: { className: string }) {
  return (
    <iframe src={church.mapEmbedUrl} title={`Map showing the ${church.tagline}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade"
      allowFullScreen className={`w-full border-0 bg-panel ${className}`} />
  );
}
