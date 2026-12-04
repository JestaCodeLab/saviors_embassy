// Details that rarely change.
// ph() shows the design's bracketed placeholder until real text is filled in.
// Set HIDE_PLACEHOLDERS=true before launch to hide any still missing.
export const ph = (value: string, placeholder: string) =>
  value || (process.env.HIDE_PLACEHOLDERS === "true" ? "" : placeholder);

// Settings come from the environment (see .env.example). NEXT_PUBLIC_ values are
// written into the pages at build time, so each must be named in full here,
// and a change needs a rebuild or redeploy.
const list = (value: string | undefined, fallback: string) =>
  (value || fallback).split(",").map((v) => v.trim()).filter(Boolean);

const address = process.env.NEXT_PUBLIC_CHURCH_ADDRESS || "La-Wireless, Accra";

export const church = {
  name: process.env.NEXT_PUBLIC_CHURCH_NAME || "The Saviors Embassy",
  tagline: process.env.NEXT_PUBLIC_CHURCH_TAGLINE || "Empire of Grace",
  address,
  area: address.split(",")[0],
  phones: list(process.env.NEXT_PUBLIC_CHURCH_PHONES, "+233 56 098 4390,+233 24 463 0159"),
  directionsUrl: process.env.NEXT_PUBLIC_DIRECTIONS_URL || "https://www.google.com/maps/search/?api=1&query=Empire+of+Grace+La+Wireless+Accra",
  mapEmbedUrl: process.env.NEXT_PUBLIC_MAP_EMBED_URL || "https://www.google.com/maps?q=5.5742542,-0.1579159&z=17&output=embed",
  socials: [
    { label: "Facebook", url: process.env.NEXT_PUBLIC_FACEBOOK_URL },
    { label: "Instagram", url: process.env.NEXT_PUBLIC_INSTAGRAM_URL },
    { label: "YouTube", url: process.env.NEXT_PUBLIC_YOUTUBE_URL },
    { label: "TikTok", url: process.env.NEXT_PUBLIC_TIKTOK_URL },
    { label: "Audiomack", url: process.env.NEXT_PUBLIC_AUDIOMACK_URL },
  ].filter((s): s is { label: string; url: string } => !!s.url),
  about: { story: "", vision: "", mission: "", beliefs: "", partnerWord: "", youth: "", ministry: "" },
};

// The number used for single "Call us" buttons: the second if there is one.
export const callPhone = church.phones[1] ?? church.phones[0];

export const quickAmounts = list(process.env.NEXT_PUBLIC_QUICK_AMOUNTS, "20,50,100,200");

export const givingTypes = list(process.env.NEXT_PUBLIC_GIVING_TYPES, "Tithe,Offering,Seed,Building project");

export const services = [
  {
    name: "The Jesus Master Class",
    short: ["Sunday · 7AM", "Worship · Praise · Word"],
    when: "Every Sunday · 7AM sharp",
    about: "Our Sunday service of worship, praise and the Word.",
    tags: ["Worship", "Praise", "Word"],
    photo: "/images/master-class-photo.jpg", photoPos: "object-center",
    flyer: "/images/flyer-master-class.jpg",
    eventsWhen: "This & every Sunday · 7AM sharp",
    eventsAbout: "Worship · Praise · Word, with Pastor BB Gilord.",
    mobileWhen: "Sundays · 7AM sharp",
    footer: "Sunday · 7AM",
  },
  {
    name: "Gethsemane Experience",
    short: ["Tuesday · 6PM", "Prayer & prophetic service"],
    when: "Every Tuesday · 6PM GMT",
    about: "A midweek prayer and prophetic service.",
    tags: ["Prayer", "Prophetic"],
    photo: "/images/pastor.jpg", photoPos: "object-[center_25%]",
    flyer: "/images/flyer-gethsemane.jpg",
    eventsWhen: "This & every Tuesday · 6PM GMT",
    eventsAbout: "Prayer and prophetic service, hosted by Pastor Gilord Bortey.",
    mobileWhen: "Tuesdays · 6PM GMT",
    footer: "Tuesday · 6PM",
  },
  {
    name: "Voices in the Night",
    short: ["Last Friday · 8PM", "Prophetic half-night"],
    when: "Last Friday monthly · 8PM – 12AM",
    about: "Our prophetic half-night of prayer and worship.",
    tags: ["Half-night", "Prophetic"],
    photo: "/images/ministering.jpg", photoPos: "object-[center_20%]",
    flyer: "/images/flyer-voices.jpg",
    eventsWhen: "Every last Friday · 8PM – 12AM",
    eventsAbout: "Prophetic half-night with Pastor BB Gilord.",
    mobileWhen: "Last Friday · 8PM – 12AM",
    footer: "Last Friday · 8PM – 12AM",
  },
];

export const nav = [
  { href: "/", label: "Home" },
  { href: "/sermons", label: "Sermons" },
  { href: "/events", label: "Events" },
  { href: "/gallery", label: "Gallery" },
  { href: "/about", label: "About" },
  { href: "/give", label: "Give & Connect" },
];

export const telHref = (p: string) => `tel:${p.replace(/\s/g, "")}`;
export const localPhone = (p: string) => p.replace("+233 ", "0");
