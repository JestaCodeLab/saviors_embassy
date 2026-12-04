import Link from "next/link";

const tabs = [["/sermons", "Messages"], ["/sermons/shorts", "Shorts"]] as const;

export function SermonTabs({ active, className = "" }: { active: (typeof tabs)[number][0]; className?: string }) {
  return (
    <nav aria-label="Sermon sections" className={className}>
      <div className="grid grid-cols-2 rounded-full bg-panel p-[5px] md:inline-grid md:min-w-80">
        {tabs.map(([href, label]) => (
          <Link key={href} href={href} aria-current={active === href ? "page" : undefined}
            className="grid h-11 place-items-center rounded-full px-6 text-sm font-semibold text-sand aria-[current=page]:bg-gold aria-[current=page]:font-bold aria-[current=page]:text-ink">
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
